import React, { useState } from 'react';
import { Calendar, Clock, User, Search, MapPin, Star, ChevronRight } from 'lucide-react';

const AppointmentBooking = () => {
  const [selectedStep, setSelectedStep] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const doctors = [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialization: 'Cardiology',
      rating: 4.9,
      experience: 15,
      location: 'Main Hospital',
      image: '/api/placeholder/64/64',
      fee: 150,
      nextAvailable: '2024-02-15'
    },
    {
      id: 2,
      name: 'Dr. Michael Chen',
      specialization: 'Dermatology',
      rating: 4.8,
      experience: 12,
      location: 'Skin Care Center',
      image: '/api/placeholder/64/64',
      fee: 120,
      nextAvailable: '2024-02-16'
    },
    {
      id: 3,
      name: 'Dr. Emily Rodriguez',
      specialization: 'Pediatrics',
      rating: 4.9,
      experience: 10,
      location: 'Children\'s Clinic',
      image: '/api/placeholder/64/64',
      fee: 100,
      nextAvailable: '2024-02-14'
    },
    {
      id: 4,
      name: 'Dr. James Wilson',
      specialization: 'Orthopedics',
      rating: 4.7,
      experience: 18,
      location: 'Sports Medicine Center',
      image: '/api/placeholder/64/64',
      fee: 180,
      nextAvailable: '2024-02-17'
    }
  ];

  const timeSlots = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'
  ];

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBookAppointment = () => {
    if (selectedDoctor && selectedDate && selectedTime) {
      alert(`Appointment booked with ${selectedDoctor.name} on ${selectedDate} at ${selectedTime}`);
      // Reset form
      setSelectedStep(1);
      setSelectedDoctor(null);
      setSelectedDate('');
      setSelectedTime('');
    }
  };

  const steps = [
    { number: 1, title: 'Select Doctor', completed: selectedDoctor !== null },
    { number: 2, title: 'Choose Date & Time', completed: selectedDate && selectedTime },
    { number: 3, title: 'Confirm Booking', completed: false }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 px-4 sm:px-0">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Book Appointment</h1>
        <p className="text-gray-600 text-sm sm:text-base">Schedule a visit with your preferred doctor</p>
      </div>

      {/* Progress Steps */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex items-center justify-between overflow-x-auto">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center min-w-0">
              <div className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 ${
                step.completed || selectedStep === step.number
                  ? 'bg-primary-600 border-primary-600 text-white'
                  : 'border-gray-300 text-gray-500'
              }`}>
                {step.completed ? '✓' : step.number}
              </div>
              <span className={`ml-2 sm:ml-3 font-medium text-xs sm:text-sm ${
                step.completed || selectedStep === step.number
                  ? 'text-primary-600'
                  : 'text-gray-500'
              }`}>
                {step.title}
              </span>
              {index < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 mx-2 sm:mx-4" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Select Doctor */}
      {selectedStep === 1 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">Select a Doctor</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search by doctor name or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 sm:pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                onClick={() => {
                  setSelectedDoctor(doctor);
                  setSelectedStep(2);
                }}
                className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                  selectedDoctor?.id === doctor.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-300'
                }`}
              >
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 sm:w-8 sm:h-8 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{doctor.name}</h3>
                    <p className="text-primary-600 font-medium text-sm">{doctor.specialization}</p>
                    <div className="flex items-center mt-2 space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center">
                        <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400 mr-1" />
                        {doctor.rating}
                      </div>
                      <span>{doctor.experience} years exp.</span>
                    </div>
                    <div className="flex items-center mt-1 text-xs sm:text-sm text-gray-600">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                      <span className="truncate">{doctor.location}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-base sm:text-lg font-semibold text-gray-900">${doctor.fee}</span>
                      <span className="text-xs sm:text-sm text-green-600">Next: {doctor.nextAvailable}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Choose Date & Time */}
      {selectedStep === 2 && selectedDoctor && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Choose Date & Time</h2>
            <p className="text-gray-600 text-sm sm:text-base">Appointment with {selectedDoctor.name}</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8">
            {/* Date Selection */}
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Select Date</h3>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm sm:text-base"
              />
            </div>

            {/* Time Selection */}
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Select Time</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`p-2 text-xs sm:text-sm border rounded-lg transition-colors ${
                      selectedTime === time
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'border-gray-300 hover:border-primary-300 hover:bg-primary-50'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => setSelectedStep(1)}
              className="w-full sm:w-auto px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={() => setSelectedStep(3)}
              disabled={!selectedDate || !selectedTime}
              className="w-full sm:w-auto px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm Booking */}
      {selectedStep === 3 && selectedDoctor && selectedDate && selectedTime && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Confirm Your Appointment</h2>
          
          <div className="bg-gray-50 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3 sm:mb-4">Doctor Details</h3>
                <div className="space-y-2">
                  <p className="text-sm sm:text-base"><span className="font-medium">Name:</span> {selectedDoctor.name}</p>
                  <p className="text-sm sm:text-base"><span className="font-medium">Specialization:</span> {selectedDoctor.specialization}</p>
                  <p className="text-sm sm:text-base"><span className="font-medium">Location:</span> {selectedDoctor.location}</p>
                  <p className="text-sm sm:text-base"><span className="font-medium">Fee:</span> ${selectedDoctor.fee}</p>
                </div>
              </div>
              <div>
                <h3 className="font-medium text-gray-900 mb-3 sm:mb-4">Appointment Details</h3>
                <div className="space-y-2">
                  <p className="text-sm sm:text-base"><span className="font-medium">Date:</span> {selectedDate}</p>
                  <p className="text-sm sm:text-base"><span className="font-medium">Time:</span> {selectedTime}</p>
                  <p className="text-sm sm:text-base"><span className="font-medium">Type:</span> Consultation</p>
                  <p className="text-sm sm:text-base"><span className="font-medium">Duration:</span> 30 minutes</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-4 sm:mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason for Visit (Optional)
            </label>
            <textarea
              rows={3}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm sm:text-base"
              placeholder="Please describe your symptoms or reason for the appointment..."
            />
          </div>

          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => setSelectedStep(2)}
              className="w-full sm:w-auto px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={handleBookAppointment}
              className="w-full sm:w-auto px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Confirm Appointment
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentBooking;