import React from 'react';
import { NavLink } from 'react-router-dom';
import Icon from '../components/Icon';
import Logo from './Logo';
import WidgetSearch from './WidgetSearch';

export default function Header() {
    return (
        <nav aria-label="Main" className="relative z-30 bg-sky-600 px-4 py-3 md:px-6">
            <div className="mx-auto max-w-6xl flex flex-wrap md:flex-nowrap items-center justify-between gap-y-3 md:gap-x-8">
                <Logo color="#FFF" />
                <WidgetSearch />
                <div className="flex items-center gap-1 sm:gap-2">
                    <NavLink to="/widgets" className="site-link">
                        <span className="hidden sm:inline"><Icon name="list" /></span>Widgets
                    </NavLink>
                    <NavLink to="/dashboard" className="site-link">
                        <span className="hidden sm:inline"><Icon name="grid" size={16} /></span>Dashboard
                    </NavLink>
                </div>
            </div>
        </nav>
    );
}
