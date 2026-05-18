import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Bookmark, Clock, PlaySquare, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function SidebarLeft() {
  const { currentUser } = useAuth();

  const shortcuts = [
    { icon: <Users className="text-blue-500" size={24} />, text: 'Friends' },
    { icon: <Clock className="text-blue-500" size={24} />, text: 'Memories' },
    { icon: <Bookmark className="text-purple-500" size={24} />, text: 'Saved' },
    { icon: <PlaySquare className="text-blue-500" size={24} />, text: 'Video' },
    { icon: <ChevronDown className="text-gray-400" size={24} />, text: 'See more' }
  ];

  return (
    <div className="sidebar sidebar-left">
      <Link to={`/profile/${currentUser?.uid}`} className="sidebar-row">
        <img 
          src={currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback"} 
          alt="" 
          className="avatar avatar-md" 
        />
        <span className="sidebar-text font-medium">{currentUser?.displayName || 'User'}</span>
      </Link>

      {shortcuts.map((item, index) => (
        <div key={index} className="sidebar-row">
          <div className="sidebar-icon">{item.icon}</div>
          <span className="sidebar-text">{item.text}</span>
        </div>
      ))}
      
      <div className="sidebar-divider"></div>
      
      <h3 className="sidebar-heading">Your Shortcuts</h3>
      <div className="sidebar-row">
        <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&q=80" alt="Group" className="shortcut-img" />
        <span className="sidebar-text">React Developers</span>
      </div>
      <div className="sidebar-row">
        <img src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=150&q=80" alt="Group" className="shortcut-img" />
        <span className="sidebar-text">Coding Bootcamp</span>
      </div>
    </div>
  );
}
