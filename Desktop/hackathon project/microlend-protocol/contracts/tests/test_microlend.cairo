// SPDX-License-Identifier: MIT
// Test file for MicroLend contract

#[cfg(test)]
mod tests {
    use starknet::ContractAddress;
    use starknet::contract_address_const;
    use starknet::testing::{set_caller_address, set_block_timestamp};
    use microlend_protocol::contracts::src::MicroLend::{
        IMicroLendDispatcher, IMicroLendDispatcherTrait
    };
    use microlend_protocol::contracts::src::MicroLend::{LoanStatus, Loan};

    // Test constants
    fn OWNER() -> ContractAddress {
        contract_address_const::<'owner'>()
    }

    fn BORROWER() -> ContractAddress {
        contract_address_const::<'borrower'>()
    }

    fn LENDER() -> ContractAddress {
        contract_address_const::<'lender'>()
    }

    fn OTHER_USER() -> ContractAddress {
        contract_address_const::<'other_user'>()
    }

    #[test]
    fn test_contract_deployment() {
        // Test that contract deploys successfully
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        let total_loans = contract.get_total_loans();
        assert(total_loans == 0, 'Initial loan count should be 0');
    }

    #[test]
    fn test_create_loan() {
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        set_caller_address(BORROWER());

        let loan_id = contract.create_loan(
            BORROWER(),
            1000000000000000000, // 1 ETH in wei
            500, // 5% interest
            30 // 30 days
        );

        assert(loan_id == 1, 'First loan should have ID 1');

        let loan = contract.get_loan(loan_id);
        assert(loan.borrower == BORROWER(), 'Loan borrower should match');
        assert(loan.amount == 1000000000000000000, 'Loan amount should match');
        assert(loan.interest_rate == 500, 'Interest rate should match');
        assert(loan.status == LoanStatus::Pending, 'New loan should be pending');
    }

    #[test]
    #[should_panic(expected: ('Only borrower can create loan',))]
    fn test_create_loan_unauthorized() {
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        set_caller_address(OTHER_USER());

        // This should panic because OTHER_USER is not the borrower
        contract.create_loan(
            BORROWER(), // Different from caller
            1000000000000000000,
            500,
            30
        );
    }

    #[test]
    fn test_fund_loan() {
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        // Create a loan first
        set_caller_address(BORROWER());
        let loan_id = contract.create_loan(
            BORROWER(),
            1000000000000000000,
            500,
            30
        );

        // Fund the loan
        set_caller_address(LENDER());
        contract.fund_loan(loan_id);

        let loan = contract.get_loan(loan_id);
        assert(loan.lender == LENDER(), 'Loan lender should match');
        assert(loan.status == LoanStatus::Active, 'Funded loan should be active');
    }

    #[test]
    fn test_endorse_borrower() {
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        set_caller_address(LENDER());

        // Endorse the borrower
        contract.endorse_borrower(BORROWER(), 8); // 8/10 trust score

        let reputation = contract.get_borrower_reputation(BORROWER());
        assert(reputation == 8, 'Reputation should match endorsement');
    }

    #[test]
    fn test_repay_loan() {
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        // Setup: Create and fund a loan
        set_caller_address(BORROWER());
        let loan_id = contract.create_loan(
            BORROWER(),
            1000000000000000000, // 1 ETH
            500, // 5%
            30
        );

        set_caller_address(LENDER());
        contract.fund_loan(loan_id);

        // Repay the loan
        set_caller_address(BORROWER());
        contract.repay_loan(loan_id, 1050000000000000000); // 1.05 ETH (principal + interest)

        let loan = contract.get_loan(loan_id);
        assert(loan.status == LoanStatus::Repaid, 'Loan should be repaid');
        assert(loan.repaid_amount == 1050000000000000000, 'Repaid amount should match');
    }

    #[test]
    fn test_get_lender_loans() {
        let contract = IMicroLendDispatcher {
            contract_address: contract_address_const::<'test_contract'>()
        };

        // Create and fund a loan
        set_caller_address(BORROWER());
        let loan_id = contract.create_loan(
            BORROWER(),
            1000000000000000000,
            500,
            30
        );

        set_caller_address(LENDER());
        contract.fund_loan(loan_id);

        // Check lender's loans
        let lender_loans = contract.get_lender_loans(LENDER());
        assert(lender_loans.len() == 1, 'Lender should have 1 loan');
        assert(*lender_loans.at(0) == loan_id, 'Loan ID should match');
    }
}