import { Link } from 'react-router-dom';

const Home = () => {
  const features = [
    { 
      icon: '🗳️', 
      title: 'Vote for Movies', 
      desc: 'Vote for your favorite movies',
      link: '/movies'
    },
    { 
      icon: '⭐', 
      title: 'Write Reviews', 
      desc: 'Share your thoughts on movies',
      link: '/movies'
    },
    { 
      icon: '📅', 
      title: 'Plan Events', 
      desc: 'Schedule movie nights',
      link: '/my-events'
    },
    { 
      icon: '💬', 
      title: 'Group Discussion', 
      desc: 'Chat with your friends',
      link: '/events'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-indigo-700">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-white mb-4">
            Welcome to Movie Night Planner!
          </h2>
          <p className="text-xl text-purple-100">
            Plan your perfect movie night with friends
          </p>
        </div>

        {/* Features Grid - Now Clickable! */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Link
              key={index}
              to={feature.link}
              className="bg-white rounded-2xl shadow-xl p-8 transform hover:scale-105 transition duration-300 cursor-pointer block"
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
              <div className="mt-4 text-purple-600 font-semibold">
                Explore →
              </div>
            </Link>
          ))}
        </div>

        {/* Coming Soon Section */}
        <div className="mt-16 bg-white rounded-2xl shadow-xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">
            All Features Are Now Live! 🚀
          </h3>
          <p className="text-gray-600">
            Start browsing movies, creating events, and chatting with friends!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;