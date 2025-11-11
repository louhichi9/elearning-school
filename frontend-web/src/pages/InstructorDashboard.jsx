import React from 'react';
import { Link } from 'react-router-dom';

function InstructorDashboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Instructor Dashboard</h1>
        <Link
          to="/dashboard/instructor/create-course"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300"
        >
          Create New Course
        </Link>
      </div>
      <p className="text-gray-600">Welcome to your dashboard. Here you can manage your courses, view student progress, and create new content.</p>
    </div>
  );
}

export default InstructorDashboard;