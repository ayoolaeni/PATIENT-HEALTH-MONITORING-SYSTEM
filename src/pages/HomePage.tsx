import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Shield, Users, ArrowRight } from 'lucide-react';

export function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-emerald-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-center space-x-3">
            <div className="bg-gradient-to-r from-sky-500 to-emerald-500 p-3 rounded-xl">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900">Femoroj Health Monitoring System</h1>
              <p className="text-lg text-gray-600 mt-1">Caring for your family's health, one reading at a time</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Monitor Your Health with Confidence
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Track blood pressure, blood sugar, and body temperature with our comprehensive 
            health monitoring platform designed for families and healthcare professionals.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-red-100 p-4 rounded-xl w-fit mx-auto mb-4">
              <Activity className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Real-time Monitoring</h3>
            <p className="text-gray-600">Track vital signs with automatic data collection and instant alerts</p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-blue-100 p-4 rounded-xl w-fit mx-auto mb-4">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Family Management</h3>
            <p className="text-gray-600">Manage health data for all family members in one secure place</p>
          </div>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="bg-emerald-100 p-4 rounded-xl w-fit mx-auto mb-4">
              <Shield className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Secure & Private</h3>
            <p className="text-gray-600">Your health data is protected with enterprise-grade security</p>
          </div>
        </div>

        {/* Login Options */}
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <Link
            to="/admin/login"
            className="group bg-gradient-to-r from-sky-500 to-sky-600 p-8 rounded-2xl text-white hover:from-sky-600 hover:to-sky-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <div className="flex items-center justify-center mb-4">
              <Shield className="h-10 w-10" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Administrator Login</h3>
            <p className="text-sky-100 mb-4">
              Access admin dashboard to manage users, view reports, and configure system settings
            </p>
            <div className="flex items-center justify-center space-x-2 group-hover:translate-x-1 transition-transform">
              <span className="font-medium">Access Admin Panel</span>
              <ArrowRight className="h-5 w-5" />
            </div>
          </Link>

          <Link
            to="/user/login"
            className="group bg-gradient-to-r from-emerald-500 to-emerald-600 p-8 rounded-2xl text-white hover:from-emerald-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <div className="flex items-center justify-center mb-4">
              <Users className="h-10 w-10" />
            </div>
            <h3 className="text-2xl font-bold mb-3">User Login</h3>
            <p className="text-emerald-100 mb-4">
              Monitor your health data, manage family members, and track your wellness journey
            </p>
            <div className="flex items-center justify-center space-x-2 group-hover:translate-x-1 transition-transform">
              <span className="font-medium">Access Your Dashboard</span>
              <ArrowRight className="h-5 w-5" />
            </div>
          </Link>
        </div>

        {/* Sign Up Link */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Don't have an account?</p>
          <Link
            to="/register"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-gray-900 font-medium rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            <span>Create New Account</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

      </section>
    </div>
  );
}