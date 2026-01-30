import React, { useState } from 'react';
import { Pill, FileText, Download, Eye, Calendar, User, Clock, Search, Filter } from 'lucide-react';

const PrescriptionViewer = () => {
  const [activeTab, setActiveTab] = useState('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const prescriptions = [
    {
      id: 1,
      medicines: [
        { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '30 days' },
        { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', duration: '30 days' }
      ],
      doctor: 'Dr. Sarah Johnson',
      specialization: 'Cardiology',
      date: '2024-01-28',
      diagnosis: 'Hypertension and Type 2 Diabetes',
      status: 'Active',
      instructions: 'Take with food. Monitor blood pressure daily.',
      followUp: '2024-02-28'
    },
    {
      id: 2,
      medicines: [
        { name: 'Amoxicillin', dosage: '500mg', frequency: 'Three times daily', duration: '7 days' }
      ],
      doctor: 'Dr. Michael Chen',
      specialization: 'General Medicine',
      date: '2024-01-15',
      diagnosis: 'Bacterial Infection',
      status: 'Completed',
      instructions: 'Complete the full course even if symptoms improve.',
      followUp: null
    },
    {
      id: 3,
      medicines: [
        { name: 'Ibuprofen', dosage: '400mg', frequency: 'As needed', duration: '14 days' },
        { name: 'Omeprazole', dosage: '20mg', frequency: 'Once daily', duration: '14 days' }
      ],
      doctor: 'Dr. Emily Rodriguez',
      specialization: 'Orthopedics',
      date: '2024-01-20',
      diagnosis: 'Lower Back Pain',
      status: 'Active',
      instructions: 'Take ibuprofen with food. Avoid heavy lifting.',
      followUp: '2024-02-20'
    }
  ];

  const filteredPrescriptions = prescriptions.filter(prescription => {
    const matchesSearch = prescription.medicines.some(med => 
      med.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || prescription.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prescription.diagnosis.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTab = activeTab === 'all' || 
      (activeTab === 'active' && prescription.status === 'Active') ||
      (activeTab === 'completed' && prescription.status === 'Completed');

    return matchesSearch && matchesTab;
  });

  const PrescriptionCard = ({ prescription }) => (
    <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-primary-100 p-2 rounded-lg">
            <Pill className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{prescription.diagnosis}</h3>
            <p className="text-xs sm:text-sm text-gray-600 truncate">by {prescription.doctor}</p>
          </div>
        </div>
        <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
          prescription.status === 'Active' 
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {prescription.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        {prescription.medicines.map((medicine, index) => (
          <div key={index} className="bg-gray-50 p-3 rounded-lg">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900 text-sm truncate">{medicine.name}</h4>
              <span className="text-xs sm:text-sm text-gray-600">{medicine.dosage}</span>
            </div>
            <div className="flex items-center justify-between mt-1 text-xs sm:text-sm text-gray-600">
              <span>{medicine.frequency}</span>
              <span>{medicine.duration}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs sm:text-sm text-gray-600 mb-4">
        <div className="flex items-center">
          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
          Prescribed: {prescription.date}
        </div>
        {prescription.followUp && (
          <div className="flex items-center">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
            Follow-up: {prescription.followUp}
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
        <button
          onClick={() => setSelectedPrescription(prescription)}
          className="flex items-center justify-center px-3 py-2 text-xs sm:text-sm bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100"
        >
          <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
          View Details
        </button>
        <button className="flex items-center justify-center px-3 py-2 text-xs sm:text-sm bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100">
          <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
          Download
        </button>
      </div>
    </div>
  );

  const PrescriptionModal = ({ prescription, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Prescription Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Doctor Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="bg-primary-100 p-2 rounded-lg">
                <User className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{prescription.doctor}</h3>
                <p className="text-sm text-gray-600">{prescription.specialization}</p>
              </div>
            </div>
          </div>

          {/* Diagnosis */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Diagnosis</h3>
            <p className="text-gray-700">{prescription.diagnosis}</p>
          </div>

          {/* Medications */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Medications</h3>
            <div className="space-y-3">
              {prescription.medicines.map((medicine, index) => (
                <div key={index} className="border border-gray-200 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-medium text-gray-900">{medicine.name}</p>
                      <p className="text-sm text-gray-600">Dosage: {medicine.dosage}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Frequency: {medicine.frequency}</p>
                      <p className="text-sm text-gray-600">Duration: {medicine.duration}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Instructions</h3>
            <p className="text-gray-700">{prescription.instructions}</p>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900">Prescribed Date</h4>
              <p className="text-gray-600">{prescription.date}</p>
            </div>
            {prescription.followUp && (
              <div>
                <h4 className="font-medium text-gray-900">Follow-up Date</h4>
                <p className="text-gray-600">{prescription.followUp}</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6 px-4 sm:px-0">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">My Prescriptions</h1>
        <p className="text-gray-600 text-sm sm:text-base">View and manage your current medications</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg overflow-x-auto">
            {[
              { key: 'active', label: 'Active', count: prescriptions.filter(p => p.status === 'Active').length },
              { key: 'completed', label: 'Completed', count: prescriptions.filter(p => p.status === 'Completed').length },
              { key: 'all', label: 'All', count: prescriptions.length }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
            <input
              type="text"
              placeholder="Search prescriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 sm:pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm sm:text-base w-full sm:w-auto"
            />
          </div>
        </div>
      </div>

      {/* Prescriptions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        {filteredPrescriptions.map((prescription) => (
          <PrescriptionCard key={prescription.id} prescription={prescription} />
        ))}
      </div>

      {filteredPrescriptions.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 sm:p-12 text-center">
          <Pill className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No prescriptions found</h3>
          <p className="text-gray-600 text-sm sm:text-base">
            {searchTerm ? 'Try adjusting your search terms' : 'You don\'t have any prescriptions yet'}
          </p>
        </div>
      )}

      {/* Prescription Detail Modal */}
      {selectedPrescription && (
        <PrescriptionModal
          prescription={selectedPrescription}
          onClose={() => setSelectedPrescription(null)}
        />
      )}
    </div>
  );
};

export default PrescriptionViewer;