import React, { useState } from 'react';
import './About.css';

const About = () => {
  const [showMore, setShowMore] = useState(false);

  const toggleShowMore = () => {
    setShowMore(!showMore);
  };

  return (
    <div className="about-container">
      <h1 className="about-title">About iNotebook</h1>
      <p className="about-description">
        iNotebook is your ultimate personal note-taking application. Designed to help you organize your thoughts, ideas, and tasks with ease. Whether you're a student, professional, or just someone who loves jotting down notes, iNotebook has you covered.
      </p>
      <button
        onClick={toggleShowMore}
        className="learn-more-btn"
      >
        {showMore ? 'Show Less' : 'Learn More'}
      </button>
      {showMore && (
        <div className="more-info">
          <h2>Features</h2>
          <ul>
            <li>✓ Create and manage multiple notebooks</li>
            <li>✓ Secure user authentication</li>
            <li>✓ Rich text editing for notes</li>
            <li>✓ Cloud synchronization</li>
            <li>✓ Cross-platform accessibility</li>
          </ul>
          <p>
            Built with React and Node.js, iNotebook ensures a seamless experience across devices. Your data is encrypted and stored securely.
          </p>
        </div>
      )}
    </div>
  );
};

export default About;
