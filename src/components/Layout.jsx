import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar component - fixed to the left */}
            <Sidebar />

            {/* Main Content Area */}
            {/* ml-72 matches the w-72 of the Sidebar to push content to the right */}
            <main className="flex-grow ml-72 p-6 transition-all duration-300">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;