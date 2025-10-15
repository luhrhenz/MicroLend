// SPDX-License-Identifier: MIT
// MicroLend Core Contract for StarkNet

use starknet::ContractAddress;

// Loan status enumeration
#[derive(Drop, Serde)]
enum LoanStatus {
    Pending,
    Active,
    Repaid,
    Defaulted,
    Cancelled,
}

#[derive(Drop, Serde, starknet::Store)]
struct Loan {
    id: u256,
    borrower: ContractAddress,
    lender: ContractAddress,
    amount: u256,           // Loan amount in wei
    interest_rate: u256,    // Interest rate in basis points (500 = 5%)
    duration: u64,          // Loan duration in days
    created_at: u64,
    status: LoanStatus,
    repaid_amount: u256,
}

// Community endorsement for credit scoring
#[derive(Drop, Serde, starknet::Store)]
struct Endorsement {
    endorser: ContractAddress,
    borrower: ContractAddress,
    trust_score: u8,        // 1-10 trust rating
    created_at: u64,
}

// Contract storage
#[starknet::interface]
trait IMicroLend<TContractState> {
    // Loan management
    fn create_loan(
        ref self: TContractState,
        borrower: ContractAddress,
        amount: u256,
        interest_rate: u256,
        duration_days: u64
    ) -> u256;

    fn fund_loan(ref self: TContractState, loan_id: u256);
    fn repay_loan(ref self: TContractState, loan_id: u256, amount: u256);
    fn check_loan_status(self: @TContractState, loan_id: u256) -> LoanStatus;

    // Community features
    fn endorse_borrower(ref self: TContractState, borrower: ContractAddress, trust_score: u8);
    fn get_borrower_reputation(self: @TContractState, borrower: ContractAddress) -> u256;

    // View functions
    fn get_loan(self: @TContractState, loan_id: u256) -> Loan;
    fn get_total_loans(self: @TContractState) -> u256;
    fn get_lender_loans(self: @TContractState, lender: ContractAddress) -> Array<u256>;
}

#[starknet::contract]
mod MicroLend {
    use starknet::{
        ContractAddress, get_caller_address, get_block_timestamp,
        contract_address_const, storage::{
            StoragePointerReadAccess, StoragePointerWriteAccess,
            Map, StoragePathEntry
        }
    };

    use super::{Loan, LoanStatus, Endorsement, IMicroLend};

    #[storage]
    struct Storage {
        // Loan storage
        loans: Map<u256, Loan>,
        loan_counter: u256,
        lender_loans: Map<ContractAddress, Array<u256>>,

        // Community features
        endorsements: Map<(ContractAddress, ContractAddress), Endorsement>,
        borrower_reputation: Map<ContractAddress, u256>,

        // Contract admin
        owner: ContractAddress,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        LoanCreated: LoanCreated,
        LoanFunded: LoanFunded,
        LoanRepaid: LoanRepaid,
        BorrowerEndorsed: BorrowerEndorsed,
    }

    #[derive(Drop, starknet::Event)]
    struct LoanCreated {
        #[key]
        loan_id: u256,
        #[key]
        borrower: ContractAddress,
        #[key]
        lender: ContractAddress,
        amount: u256,
        interest_rate: u256,
        duration: u64,
    }

    #[derive(Drop, starknet::Event)]
    struct LoanFunded {
        #[key]
        loan_id: u256,
        #[key]
        lender: ContractAddress,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct LoanRepaid {
        #[key]
        loan_id: u256,
        #[key]
        borrower: ContractAddress,
        amount: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct BorrowerEndorsed {
        #[key]
        endorser: ContractAddress,
        #[key]
        borrower: ContractAddress,
        trust_score: u8,
    }

    #[constructor]
    fn constructor(ref self: ContractState, owner: ContractAddress) {
        self.owner.write(owner);
        self.loan_counter.write(0);
    }

    #[abi(embed_v0)]
    impl MicroLendImpl of IMicroLend<ContractState> {
        fn create_loan(
            ref self: ContractState,
            borrower: ContractAddress,
            amount: u256,
            interest_rate: u256,
            duration_days: u64
        ) -> u256 {
            // Only allow borrowers to create loans for themselves
            let caller = get_caller_address();
            assert(caller == borrower, 'Only borrower can create loan');

            // Validate loan parameters
            assert(amount >= 10, 'Minimum loan amount is 10 wei');
            assert(amount <= 500, 'Maximum loan amount is 500 wei');
            assert(interest_rate >= 100, 'Minimum interest rate 1%');
            assert(interest_rate <= 2000, 'Maximum interest rate 20%');
            assert(duration_days >= 1, 'Minimum duration 1 day');
            assert(duration_days <= 365, 'Maximum duration 365 days');

            let loan_id = self.loan_counter.read() + 1;

            let loan = Loan {
                id: loan_id,
                borrower,
                lender: contract_address_const::<0>(), // No lender yet
                amount,
                interest_rate,
                duration: duration_days,
                created_at: get_block_timestamp(),
                status: LoanStatus::Pending,
                repaid_amount: 0,
            };

            self.loans.write(loan_id, loan);
            self.loan_counter.write(loan_id);

            self.emit(LoanCreated {
                loan_id,
                borrower,
                lender: contract_address_const::<0>(),
                amount,
                interest_rate,
                duration: duration_days,
            });

            loan_id
        }

        fn fund_loan(ref self: ContractState, loan_id: u256) {
            let caller = get_caller_address();
            let mut loan = self.loans.read(loan_id);

            // Validate loan can be funded
            assert(loan.status == LoanStatus::Pending, 'Loan not available for funding');
            assert(loan.lender == contract_address_const::<0>(), 'Loan already funded');

            // Update loan
            loan.lender = caller;
            loan.status = LoanStatus::Active;

            self.loans.write(loan_id, loan);

            // Add to lender's loan list
            let mut lender_loans = self.lender_loans.read(caller);
            lender_loans.append(loan_id);
            self.lender_loans.write(caller, lender_loans);

            self.emit(LoanFunded {
                loan_id,
                lender: caller,
                amount: loan.amount,
            });
        }

        fn repay_loan(ref self: ContractState, loan_id: u256, amount: u256) {
            let caller = get_caller_address();
            let mut loan = self.loans.read(loan_id);

            // Validate repayment
            assert(loan.borrower == caller, 'Only borrower can repay');
            assert(loan.status == LoanStatus::Active, 'Loan not active');
            assert(amount > 0, 'Repayment amount must be positive');

            loan.repaid_amount += amount;

            // Check if loan is fully repaid
            let total_owed = loan.amount + (loan.amount * loan.interest_rate / 10000);
            if loan.repaid_amount >= total_owed {
                loan.status = LoanStatus::Repaid;
            }

            self.loans.write(loan_id, loan);

            self.emit(LoanRepaid {
                loan_id,
                borrower: caller,
                amount,
            });
        }

        fn check_loan_status(self: @ContractState, loan_id: u256) -> LoanStatus {
            let loan = self.loans.read(loan_id);
            loan.status
        }

        fn endorse_borrower(ref self: ContractState, borrower: ContractAddress, trust_score: u8) {
            let caller = get_caller_address();

            // Validate endorsement
            assert(caller != borrower, 'Cannot endorse yourself');
            assert(trust_score >= 1, 'Minimum trust score is 1');
            assert(trust_score <= 10, 'Maximum trust score is 10');

            let endorsement = Endorsement {
                endorser: caller,
                borrower,
                trust_score,
                created_at: get_block_timestamp(),
            };

            self.endorsements.write((caller, borrower), endorsement);

            // Update borrower reputation (simple average for now)
            let current_rep = self.borrower_reputation.read(borrower);
            let new_rep = (current_rep + trust_score.into()) / 2;
            self.borrower_reputation.write(borrower, new_rep);

            self.emit(BorrowerEndorsed {
                endorser: caller,
                borrower,
                trust_score,
            });
        }

        fn get_borrower_reputation(self: @ContractState, borrower: ContractAddress) -> u256 {
            self.borrower_reputation.read(borrower)
        }

        fn get_loan(self: @ContractState, loan_id: u256) -> Loan {
            self.loans.read(loan_id)
        }

        fn get_total_loans(self: @ContractState) -> u256 {
            self.loan_counter.read()
        }

        fn get_lender_loans(self: @ContractState, lender: ContractAddress) -> Array<u256> {
            self.lender_loans.read(lender)
        }
    }
}