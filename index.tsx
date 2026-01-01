
import { GoogleGenAI } from "@google/genai";

// --- MOCK DATA ---
const mockUsers = [
  { id: 1, name: 'Admin User', email: 'admin@goldstab.com', password: 'admin', role: 'admin', location: 'Head Office', region: 'National' },
  { id: 2, name: 'John Doe', email: 'john@goldstab.com', password: 'password', role: 'member', location: 'Mumbai', region: 'West' },
  { id: 3, name: 'Jane Smith', email: 'jane@goldstab.com', password: 'password', role: 'member', location: 'Delhi', region: 'North' },
  { id: 4, name: 'Peter Jones', email: 'peter@goldstab.com', password: 'password', role: 'member', location: 'Chennai', region: 'South' },
  { id: 5, name: 'Amit Kumar', email: 'amit@goldstab.com', password: 'password', role: 'member', location: 'Kolkata', region: 'East' },
  { id: 6, name: 'Priya Sharma', email: 'priya@goldstab.com', password: 'password', role: 'member', location: 'Bengaluru', region: 'South' },
];

const announcementCategories = ['All', 'leather', 'pvc pipe', 'films', 'foam', 'paint', 'cloth', 'Social Welfare'];

let mockAnnouncements = [
  { id: 7, title: 'Community Blood Donation Drive', content: 'Join us for our annual blood donation drive next Saturday. Your contribution can save lives. Venue and time details to follow.', author: 'Admin User', date: '2024-07-22', category: 'Social Welfare', likes: 45, shares: 20 },
  { id: 1, title: 'Annual General Meeting 2024', content: 'The Annual General Meeting will be held virtually on August 15th. All members are requested to attend. A detailed agenda will be shared shortly.', author: 'Admin User', date: '2024-07-20', category: 'pvc pipe', likes: 12, shares: 5 },
  { id: 2, title: 'New Regional Head for North Zone', content: 'We are pleased to announce Mr. Vikram Singh as the new Regional Head for the North Zone. Please join us in welcoming him.', author: 'Admin User', date: '2024-07-18', category: 'leather', likes: 25, shares: 8 },
  { id: 3, title: 'Q2 Performance Review', content: 'The quarterly performance review for Q2 is now available on the portal. Members can log in to view the detailed report.', author: 'Admin User', date: '2024-07-15', category: 'films', likes: 8, shares: 2 },
  { id: 4, title: 'Innovations in Foam Technology Webinar', content: 'Join our webinar on the latest innovations in foam manufacturing and sustainability.', author: 'Admin User', date: '2024-07-12', category: 'foam', likes: 18, shares: 7 },
  { id: 5, title: 'New Eco-Friendly Paint Coating Launch', content: 'Introducing our new line of eco-friendly paints, designed for superior performance and minimal environmental impact.', author: 'Admin User', date: '2024-07-10', category: 'paint', likes: 30, shares: 15 },
  { id: 6, title: 'Advances in Technical Cloth Materials', content: 'Discover the latest advancements in technical cloth materials for industrial applications.', author: 'Admin User', date: '2024-07-08', category: 'cloth', likes: 22, shares: 9 },
];


const mockEvents = [
    { id: 1, title: 'Virtual Conference: Future of Gold', date: '2024-08-05', time: '10:00 AM - 1:00 PM', description: 'A virtual conference featuring industry experts discussing the future trends in the gold market.'},
    { id: 2, title: 'West Region Members Meetup', date: '2024-08-12', time: '6:00 PM', description: 'An informal meetup for all members from the West region.'},
    { id: 3, title: 'South Region Strategy Session', date: '2024-08-20', time: '11:00 AM', description: 'A planning session for members in the South region to discuss goals for the upcoming quarter.'}
];

const mockMessages = [
    { from: 'admin', text: 'Hello! Welcome to the GoldStab Community portal. How can I help you today?', time: '10:30 AM' },
    { from: 'member', text: 'Hi, I had a question about the upcoming virtual conference.', time: '10:32 AM' },
    { from: 'admin', text: 'Of course, I can help with that. What would you like to know?', time: '10:33 AM' }
];

// --- API INITIALIZATION ---
let ai;
try {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
} catch (error) {
    console.error("Failed to initialize GoogleGenAI", error);
}


// --- STATE MANAGEMENT ---
const state = {
  currentUser: null,
  currentView: 'login', // login, announcements, members, calendar, messages, admin
  isLoading: false,
};

// --- DOM ELEMENTS ---
const root = document.getElementById('root');

// --- HELPERS ---
const getInitials = (name) => name.split(' ').map(n => n[0]).join('').toUpperCase();

// --- RENDER FUNCTIONS ---
const render = () => {
  root.innerHTML = '';
  if (state.currentView === 'login') {
    root.innerHTML = renderLogin();
  } else {
    root.innerHTML = renderAppShell();
    renderPageContent();
  }
  attachEventListeners();
};

const renderLogin = () => {
  return `
    <div class="login-container">
      <div class="login-form">
        <h1>GoldStab <span class="highlight">Community</span></h1>
        <p>Private portal for members</p>
        <form id="login-form">
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" required value="john@goldstab.com">
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" required value="password">
          </div>
          <button type="submit" class="btn btn-primary">Login</button>
        </form>
      </div>
    </div>
  `;
};

const renderAppShell = () => {
    const user = state.currentUser;
    if (!user) return renderLogin();

    return `
    <div class="website-container">
      <header class="main-header">
        <div class="header-content">
            <div class="brand">
                <span class="material-icons brand-logo">verified</span>
                <span class="brand-title">GoldStab</span>
            </div>
            <nav class="main-nav" id="main-nav">
                <ul class="nav-menu">
                    <li class="nav-item"><a href="#announcements" class="${state.currentView === 'announcements' ? 'active' : ''}"><span class="material-icons">campaign</span>Announcements</a></li>
                    <li class="nav-item"><a href="#members" class="${state.currentView === 'members' ? 'active' : ''}"><span class="material-icons">groups</span>Members</a></li>
                    <li class="nav-item"><a href="#calendar" class="${state.currentView === 'calendar' ? 'active' : ''}"><span class="material-icons">event</span>Calendar</a></li>
                    <li class="nav-item"><a href="#messages" class="${state.currentView === 'messages' ? 'active' : ''}"><span class="material-icons">chat</span>Messages</a></li>
                    ${user.role === 'admin' ? `<li class="nav-item"><a href="#admin" class="${state.currentView === 'admin' ? 'active' : ''}"><span class="material-icons">admin_panel_settings</span>Admin Dashboard</a></li>` : ''}
                </ul>
            </nav>
            <div class="header-actions">
                <div class="user-profile">
                    <div class="avatar">${getInitials(user.name)}</div>
                    <div class="user-info">
                        <h4>${user.name}</h4>
                    </div>
                </div>
                <button class="menu-toggle" id="menu-toggle">
                    <span class="material-icons">menu</span>
                </button>
            </div>
        </div>
      </header>
      <main class="main-content" id="page-content">
        <!-- Page content will be rendered here -->
      </main>
    </div>
  `;
};

const renderPageContent = () => {
    const contentEl = document.getElementById('page-content');
    if (!contentEl) return;

    let content = '';
    switch(state.currentView) {
        case 'announcements':
            content = renderAnnouncements();
            break;
        case 'members':
            content = renderMembers();
            break;
        case 'calendar':
            content = renderCalendar();
            break;
        case 'messages':
            content = renderMessages();
            break;
        case 'admin':
            content = renderAdminDashboard();
            break;
        default:
            state.currentView = 'announcements';
            content = renderAnnouncements();
    }
    contentEl.innerHTML = content;
    attachPageSpecificEventListeners();
};

const renderAnnouncementList = (announcements) => {
    if (announcements.length === 0) {
        return `<div class="card"><p>No announcements found in this category.</p></div>`;
    }
    return announcements.map(ann => `
        <div class="card announcement-card" data-id="${ann.id}">
            <h3>${ann.title}</h3>
            <div class="announcement-meta">
                By <strong>${ann.author}</strong> on ${new Date(ann.date).toLocaleDateString()}
            </div>
            <p class="announcement-content">${ann.content}</p>
            <div class="announcement-actions">
                <button class="action-btn like-btn">
                    <span class="material-icons">favorite_border</span>
                    <span class="like-count">${ann.likes}</span>
                </button>
                <button class="action-btn share-btn">
                    <span class="material-icons">share</span>
                    <span>Share</span>
                </button>
            </div>
        </div>
    `).join('');
};

const renderAnnouncements = () => {
    return `
        <div class="page-header">
            <h2>Announcements</h2>
            <p>Latest updates and news from the community admin.</p>
        </div>
        <div class="category-filter">
            ${announcementCategories.map(cat => `<button class="category-btn ${cat === 'All' ? 'active' : ''}" data-category="${cat}">${cat}</button>`).join('')}
        </div>
        <div id="announcements-list">
            ${renderAnnouncementList(mockAnnouncements)}
        </div>
    `;
};

const renderMemberList = (members) => {
    if (members.length === 0) {
        return `<div class="card"><p>No members found matching your search.</p></div>`;
    }
    return members.map(member => `
        <div class="card member-card">
            <div class="avatar">${getInitials(member.name)}</div>
            <div class="member-info">
                <h4>${member.name}</h4>
                <p class="location"><span class="material-icons">location_on</span> ${member.location}, ${member.region}</p>
            </div>
        </div>
    `).join('');
};

const renderMembers = () => {
    const members = mockUsers.filter(u => u.role === 'member');
    return `
        <div class="page-header">
            <h2>Community Members</h2>
            <p>Connect with other members from across all regions.</p>
        </div>
        <div class="search-bar">
            <input type="text" placeholder="Search members by name, location, or region..." id="member-search-input">
            <button><span class="material-icons">search</span></button>
        </div>
        <div id="members-list" class="members-grid">
            ${renderMemberList(members)}
        </div>
    `;
};

const renderCalendar = () => {
    return `
        <div class="page-header">
            <h2>Event Calendar</h2>
            <p>Upcoming virtual conferences, meetups, and events.</p>
        </div>
        <div class="calendar-grid">
            ${mockEvents.map(event => {
                const eventDate = new Date(event.date);
                const month = eventDate.toLocaleString('default', { month: 'short' });
                const day = eventDate.getDate();
                return `
                <div class="card event-card">
                    <div class="event-date">
                        <div class="month">${month}</div>
                        <div class="day">${day}</div>
                    </div>
                    <div class="event-details">
                        <h3 class="event-title">${event.title}</h3>
                        <p class="event-time"><span class="material-icons">schedule</span> ${event.time}</p>
                        <p class="event-description">${event.description}</p>
                        <button class="btn btn-secondary btn-small">View Details</button>
                    </div>
                </div>
            `}).join('')}
        </div>
    `;
};

const renderMessages = () => {
    return `
        <div class="page-header">
            <h2>Messages</h2>
            <p>Your private conversation with the community admin.</p>
        </div>
        <div class="card chat-container">
            <div class="chat-header">
                <div class="avatar">${getInitials('Admin User')}</div>
                <h3>Admin Support</h3>
            </div>
            <div class="message-list">
                ${mockMessages.map(msg => `
                    <div class="message ${msg.from === 'member' ? 'sent' : 'received'}">
                        <div class="message-bubble">
                            <p>${msg.text}</p>
                            <span class="message-time">${msg.time}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="message-input-area">
                <input type="text" placeholder="Type your message..." class="form-control">
                <button class="btn btn-primary"><span class="material-icons">send</span></button>
            </div>
        </div>
    `;
};


const renderAdminDashboard = () => {
    return `
        <div class="page-header">
            <h2>Admin Dashboard</h2>
            <p>Manage community content and members.</p>
        </div>
        <div class="dashboard-grid">
            <div class="card stat-card">
                <span class="material-icons">groups</span>
                <div class="stat-info">
                    <div class="value">${mockUsers.length}</div>
                    <div class="label">Total Members</div>
                </div>
            </div>
            <div class="card stat-card">
                <span class="material-icons">public</span>
                <div class="stat-info">
                    <div class="value">9</div>
                    <div class="label">Regions</div>
                </div>
            </div>
            <div class="card stat-card">
                <span class="material-icons">location_city</span>
                <div class="stat-info">
                    <div class="value">88</div>
                    <div class="label">Locations</div>
                </div>
            </div>
        </div>
        <div class="admin-section">
            <h3>Create New Announcement</h3>
            <div class="card">
                <form id="announcement-form">
                    <div class="form-group">
                        <label for="ann-title">Title</label>
                        <input type="text" id="ann-title" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label for="ann-content">Content</label>
                        <textarea id="ann-content" class="form-control" required></textarea>
                        <button type="button" class="btn btn-ai" id="generate-ai-content">
                            <span class="material-icons">auto_awesome</span> Generate with AI
                        </button>
                    </div>
                    <div id="ai-spinner" class="loading-spinner hidden"></div>
                    <button type="submit" class="btn btn-primary">Post Announcement</button>
                </form>
            </div>
        </div>
    `;
};


// --- EVENT HANDLERS ---
const attachEventListeners = () => {
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  const navLinks = document.querySelectorAll('.nav-item a');
  navLinks.forEach(link => {
    link.addEventListener('click', handleNavigation);
  });

  const menuToggle = document.getElementById('menu-toggle');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        document.getElementById('main-nav').classList.toggle('nav-open');
    });
  }
  
  attachPageSpecificEventListeners();
};

const attachPageSpecificEventListeners = () => {
    if (state.currentView === 'admin') {
        const aiButton = document.getElementById('generate-ai-content');
        if (aiButton) {
            aiButton.addEventListener('click', handleAiGenerate);
        }
    } else if (state.currentView === 'members') {
        const searchInput = document.getElementById('member-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', handleMemberSearch);
        }
    } else if (state.currentView === 'announcements') {
        const categoryFilter = document.querySelector('.category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('click', handleCategoryFilter);
        }
        const announcementsList = document.getElementById('announcements-list');
        if (announcementsList) {
            announcementsList.addEventListener('click', handleAnnouncementAction);
        }
    }
};

const handleLogin = (e) => {
  e.preventDefault();
  const email = (document.getElementById('email') as HTMLInputElement).value;
  const password = (document.getElementById('password') as HTMLInputElement).value;

  const user = mockUsers.find(u => u.email === email && u.password === password);

  if (user) {
    state.currentUser = user;
    state.currentView = 'announcements';
    window.location.hash = 'announcements';
    render();
  } else {
    alert('Invalid credentials');
  }
};

const handleNavigation = (e) => {
    e.preventDefault();
    const link = e.currentTarget as HTMLAnchorElement;
    const view = link.getAttribute('href').substring(1);
    
    // Close mobile nav on click
    document.getElementById('main-nav')?.classList.remove('nav-open');

    if (view !== state.currentView) {
        state.currentView = view;
        window.location.hash = view;
        document.querySelector('.nav-item a.active')?.classList.remove('active');
        link.classList.add('active');
        renderPageContent();
    }
};

const handleMemberSearch = (e) => {
    const searchTerm = (e.target as HTMLInputElement).value.toLowerCase();
    const allMembers = mockUsers.filter(u => u.role === 'member');
    const filteredMembers = allMembers.filter(member => 
        member.name.toLowerCase().includes(searchTerm) ||
        member.location.toLowerCase().includes(searchTerm) ||
        member.region.toLowerCase().includes(searchTerm)
    );
    const membersListEl = document.getElementById('members-list');
    if (membersListEl) {
        membersListEl.innerHTML = renderMemberList(filteredMembers);
    }
};

const handleCategoryFilter = (e) => {
    const target = e.target as HTMLButtonElement;
    if (!target.classList.contains('category-btn')) return;

    const category = target.dataset.category;
    
    // Update active button
    document.querySelector('.category-btn.active').classList.remove('active');
    target.classList.add('active');

    const filteredAnnouncements = category === 'All'
        ? mockAnnouncements
        : mockAnnouncements.filter(ann => ann.category === category);
    
    const listEl = document.getElementById('announcements-list');
    if (listEl) {
        listEl.innerHTML = renderAnnouncementList(filteredAnnouncements);
    }
};

const handleAnnouncementAction = (e) => {
    const target = e.target as HTMLElement;
    const likeBtn = target.closest('.like-btn');
    const shareBtn = target.closest('.share-btn');

    if (likeBtn) {
        const card = likeBtn.closest('.announcement-card');
        // Fix: Use `instanceof HTMLElement` as a type guard for `card`. This ensures `card` is not null
        // and is of a type that has the `dataset` property, fixing the error.
        if (card instanceof HTMLElement) {
            const annId = parseInt(card.dataset.id, 10);
            const announcement = mockAnnouncements.find(a => a.id === annId);
            
            if (announcement) {
                announcement.likes += 1;
                const likeCountEl = likeBtn.querySelector('.like-count');
                if (likeCountEl) {
                    likeCountEl.textContent = announcement.likes.toString();
                }
                const icon = likeBtn.querySelector('.material-icons');
                if (icon) {
                    icon.textContent = 'favorite';
                }
                likeBtn.classList.add('liked');
            }
        }
    }

    if (shareBtn) {
        alert('Sharing functionality would be implemented here!');
    }
};

const handleAiGenerate = async () => {
    if (!ai) {
        alert("AI service is not available.");
        return;
    }
    const title = (document.getElementById('ann-title') as HTMLInputElement).value;
    if (!title) {
        alert("Please provide a title for the announcement first.");
        return;
    }

    const spinner = document.getElementById('ai-spinner');
    const contentTextArea = document.getElementById('ann-content') as HTMLTextAreaElement;
    const aiButton = document.getElementById('generate-ai-content') as HTMLButtonElement;

    spinner.classList.remove('hidden');
    aiButton.disabled = true;
    contentTextArea.disabled = true;

    try {
        const prompt = `Based on the title "${title}", write a professional and clear announcement for the members of the GoldStab Community.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: 'You are a community manager writing a clear and engaging announcement for members. Be concise and professional.',
            },
        });
        
        contentTextArea.value = response.text;

    } catch (error) {
        console.error("AI content generation failed:", error);
        alert("Failed to generate content. Please try again.");
    } finally {
        spinner.classList.add('hidden');
        aiButton.disabled = false;
        contentTextArea.disabled = false;
    }
};


// --- INITIALIZATION ---
const init = () => {
  const hash = window.location.hash.substring(1);
  // This part of the logic is for handling page reloads.
  // We don't have session persistence, so we'll always start at login.
  // In a real app, you'd check for a session token here.
  if (!state.currentUser) {
    state.currentView = 'login';
  } else {
     if (hash === 'announcements' || hash === 'members' || hash === 'calendar' || hash === 'messages' || (hash === 'admin' && state.currentUser.role === 'admin')) {
      state.currentView = hash;
    } else {
      state.currentView = 'announcements';
    }
  }
  render();
};

init();
