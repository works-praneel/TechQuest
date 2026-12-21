import React from 'react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="mx-auto text-center mb-12">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mx-auto mb-8 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-2 15l-5-5l1.414-1.414L10 14.172l4.95-4.953 1.414 1.414L12 15.586l4.95 4.953-1.414 1.414L15 19.586z"/>
            </svg>
          </div>
          <h1 className="text-4xl font-bold mb-4">About TechQuest</h1>
          <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
            TechQuest is an interactive learning platform where you master tech skills through
            gameplay. Explore 15+ domains including Blockchain, IoT, Cyber Security, DevOps,
            AI, System Design, and more through RPGs, simulations, and real-world projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Our Mission</h3>
            <p className="text-slate-400 text-sm">
              To democratize tech education by making learning interactive, engaging, and
              accessible to everyone regardless of background or location.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Team</h3>
            <p className="text-slate-400 text-sm">
              Built by a passionate team of educators, developers, and game designers
              committed to transforming how people learn technology.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Get Involved</h3>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>Contribute content or curriculum</li>
              <li>Become a mentor or tutor</li>
              <li>Partner with us for corporate training</li>
              <li>Share your tech journey as a creator</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-12">
          <p className="text-center text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} TechQuest. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;