import { Link } from 'react-router-dom';
import { HardHat, Briefcase, Search, Users, Clock, CheckCircle } from 'lucide-react';

const HomePage = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative isolate overflow-hidden bg-gradient-to-b from-gray-100 to-white">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              <span className="block text-primary">WorkCircle</span>
              <span className="block">Where Work Gets Done</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Connect contractors with skilled day laborers instantly. 
              Post jobs, find workers, and get to work—all in one place.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                to="/register"
                className="rounded-md bg-primary px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors"
              >
                Get Started
              </Link>
              <Link
                to="/how-it-works"
                className="text-lg font-semibold leading-6 text-gray-900 hover:text-primary transition-colors"
              >
                Learn more <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-24 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              How WorkCircle Works
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Simple, straightforward, and effective job connections.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {/* For Contractors */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-8">
              <div className="flex items-center mb-6">
                <Briefcase className="h-8 w-8 text-primary" />
                <h3 className="ml-3 text-2xl font-bold text-gray-900">For Contractors</h3>
              </div>
              
              <div className="space-y-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-primary">
                      1
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-medium text-gray-900">Post Job Circles</h4>
                    <p className="mt-1 text-gray-600">
                      Create detailed job postings with all the specifics: type of work, workers needed, location, and pay.
                    </p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-primary">
                      2
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-medium text-gray-900">Review Workers</h4>
                    <p className="mt-1 text-gray-600">
                      Browse worker profiles, see skills and experience, and select the perfect team for your job.
                    </p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-primary">
                      3
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-medium text-gray-900">Confirm Your Crew</h4>
                    <p className="mt-1 text-gray-600">
                      Select workers from the pool and confirm your crew when you have all the help you need.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <Link
                  to="/register"
                  className="block w-full rounded-md bg-primary px-4 py-3 text-center text-lg font-semibold text-white shadow-sm hover:bg-primary-dark transition-colors"
                >
                  Sign Up as a Contractor
                </Link>
              </div>
            </div>
            
            {/* For Laborers */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm p-8">
              <div className="flex items-center mb-6">
                <HardHat className="h-8 w-8 text-secondary" />
                <h3 className="ml-3 text-2xl font-bold text-gray-900">For Day Laborers</h3>
              </div>
              
              <div className="space-y-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-light text-secondary">
                      1
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-medium text-gray-900">Find Nearby Work</h4>
                    <p className="mt-1 text-gray-600">
                      Discover available job circles in your area that match your skills and experience.
                    </p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-light text-secondary">
                      2
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-medium text-gray-900">Join the Circle</h4>
                    <p className="mt-1 text-gray-600">
                      Apply to join job circles that interest you and showcase your skills to contractors.
                    </p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-light text-secondary">
                      3
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="text-lg font-medium text-gray-900">Get Hired & Work</h4>
                    <p className="mt-1 text-gray-600">
                      Receive job confirmations, show up ready to work, and build your reputation.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <Link
                  to="/register"
                  className="block w-full rounded-md bg-secondary px-4 py-3 text-center text-lg font-semibold text-white shadow-sm hover:bg-secondary-dark transition-colors"
                >
                  Sign Up as a Laborer
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Section */}
      <div className="py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Why Choose WorkCircle?
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              We're changing how construction staffing works, one circle at a time.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="h-14 w-14 flex items-center justify-center rounded-full bg-primary-light mb-4">
                <Search className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Instant Matching</h3>
              <p className="text-gray-600">Find the right workers or jobs in your area, right when you need them.</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="h-14 w-14 flex items-center justify-center rounded-full bg-primary-light mb-4">
                <Users className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Verified Workers</h3>
              <p className="text-gray-600">All workers are verified with skills and experience you can trust.</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="h-14 w-14 flex items-center justify-center rounded-full bg-primary-light mb-4">
                <Clock className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Quick Setup</h3>
              <p className="text-gray-600">Post jobs or find work in minutes with our streamlined platform.</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="h-14 w-14 flex items-center justify-center rounded-full bg-primary-light mb-4">
                <CheckCircle className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Reliable Teams</h3>
              <p className="text-gray-600">Build reliable crews and find dependable work opportunities.</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="bg-primary">
        <div className="mx-auto max-w-7xl py-16 px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Ready to find your next job or worker?
              </h2>
              <p className="mt-4 text-lg text-white opacity-90">
                Join WorkCircle today and transform how you find construction work.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/register"
                className="rounded-md bg-white px-8 py-3 text-center text-lg font-semibold text-primary shadow hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                Get Started Now
              </Link>
              <Link
                to="/contact"
                className="rounded-md bg-transparent border border-white px-8 py-3 text-center text-lg font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;