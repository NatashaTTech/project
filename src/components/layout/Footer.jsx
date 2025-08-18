import { HardHat, Briefcase, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <HardHat className="h-6 w-6 text-primary mr-2" />
              <Briefcase className="h-6 w-6 text-primary" />
              <span className="ml-2 text-xl font-bold">WorkCircle</span>
            </div>
            <p className="text-gray-300 text-sm">
              Connecting contractors and day laborers through reliable, on-demand workforce solutions.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/" className="text-gray-300 hover:text-primary transition-colors">Home</a>
              </li>
              <li>
                <a href="/about" className="text-gray-300 hover:text-primary transition-colors">About Us</a>
              </li>
              <li>
                <a href="/how-it-works" className="text-gray-300 hover:text-primary transition-colors">How It Works</a>
              </li>
              <li>
                <a href="/safety" className="text-gray-300 hover:text-primary transition-colors">Safety Guidelines</a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <p className="text-gray-300 text-sm mb-2">
              Have questions? We're here to help!
            </p>
            <a 
              href="mailto:support@workcircle.com"
              className="text-primary hover:text-primary-dark transition-colors"
            >
              support@WorkCircle.com
            </a>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-300 text-sm">
          <div className="flex items-center justify-center">
            <span>Made with</span>
            <Heart className="h-4 w-4 mx-1 text-primary" />
            <span>by WorkCircle Team &copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;