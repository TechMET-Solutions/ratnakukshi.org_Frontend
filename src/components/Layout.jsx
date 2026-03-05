import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="d-flex min-vh-100">
            <Sidebar />
            <main className="content-area">
                {children}
            </main>
        </div>
    );
};

export default Layout;
