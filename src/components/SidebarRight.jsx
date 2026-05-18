import React from 'react';
import { Search, MoreHorizontal, Video } from 'lucide-react';

export default function SidebarRight() {
  const contacts = [
    { name: "Sarah Jenkins", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" },
    { name: "Michael Chen", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael" },
    { name: "Jessica Alba", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica" },
    { name: "David Kim", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David" },
    { name: "Emma Watson", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma" },
  ];

  return (
    <div className="sidebar sidebar-right">
      <div className="sidebar-header">
        <h3 className="sidebar-heading m-0">Contacts</h3>
        <div className="sidebar-header-icons">
          <div className="icon-btn-small"><Video size={16} /></div>
          <div className="icon-btn-small"><Search size={16} /></div>
          <div className="icon-btn-small"><MoreHorizontal size={16} /></div>
        </div>
      </div>

      {contacts.map((contact, index) => (
        <div key={index} className="contact-row">
          <div className="contact-avatar-container">
            <img src={contact.avatar} alt={contact.name} className="avatar avatar-md" />
            <div className="online-indicator"></div>
          </div>
          <span className="contact-name">{contact.name}</span>
        </div>
      ))}
    </div>
  );
}
