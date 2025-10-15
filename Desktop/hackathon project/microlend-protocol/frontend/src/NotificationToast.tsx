import React from 'react';
import { useNotifications, Notification } from './NotificationContext';

const NotificationToast: React.FC<{ notification: Notification }> = ({ notification }) => {
 const { removeNotification } = useNotifications();

 const getIcon = (type: Notification['type']) => {
   switch (type) {
     case 'success':
       return '✅';
     case 'error':
       return '❌';
     case 'warning':
       return '⚠️';
     case 'info':
     default:
       return 'ℹ️';
   }
 };

 const getStyles = (type: Notification['type']) => {
   switch (type) {
     case 'success':
       return 'border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200';
     case 'error':
       return 'border-l-red-500 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200';
     case 'warning':
       return 'border-l-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200';
     case 'info':
     default:
       return 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200';
   }
 };

 return (
   <div className={`
     max-w-sm w-full p-5 rounded-xl border-l-4 shadow-xl backdrop-blur-md
     animate-slide-in transform hover:scale-105 transition-all duration-300
     ${getStyles(notification.type)}
   `}>
     <div className="flex items-start justify-between">
       <div className="flex items-start space-x-3 flex-1">
         <div className="flex-shrink-0 text-xl">
           {getIcon(notification.type)}
         </div>
         <div className="flex-1 text-center">
           <p className="text-sm font-bold leading-tight">
             {notification.title}
           </p>
           <p className="mt-2 text-xs opacity-95 leading-relaxed">
             {notification.message}
           </p>
         </div>
       </div>
       <div className="ml-3 flex-shrink-0">
         <button
           onClick={() => removeNotification(notification.id)}
           className="inline-flex items-center justify-center w-6 h-6 text-current hover:opacity-70 focus:outline-none focus:opacity-70 transition-all duration-200 rounded-full hover:bg-black/10"
         >
           <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
             <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
           </svg>
         </button>
       </div>
     </div>
   </div>
 );
};

export const NotificationContainer: React.FC = () => {
 const { notifications } = useNotifications();

 if (notifications.length === 0) return null;

 return (
   <div className="fixed top-6 right-6 z-50 flex flex-col items-end space-y-4 max-w-sm">
     {notifications.map((notification, index) => (
       <div
         key={notification.id}
         className="pointer-events-auto w-full animate-fade-in"
         style={{
           animationDelay: `${index * 100}ms`,
           animationFillMode: 'forwards'
         }}
       >
         <NotificationToast notification={notification} />
       </div>
     ))}
   </div>
 );
};