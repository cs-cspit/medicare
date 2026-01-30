import React, { useState } from 'react';
import { FileText, Download, Eye, Calendar, User, Activity, Search, Filter, Plus } from 'lucide-react';

const MedicalRecords = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const medicalRecords = [
    {
      id: 1,
      title: 'Annual Physical Examination',
      type: 'consultation',
      doctor: 'Dr. Sarah Johnson',
      specialization: 'General Medicine',
      date: '2024-01-28',
      diagnosis: ['Hypertension', 'Pre-diabetes'],
      treatment: 'Lifestyle modifications and medication',
      vitalSigns: {
        bloodPressure: '140/90 mmHg',
        temperature: '98.6°F',
        heartRate: '72 bpm',
        weight: '180 lbs',
        height: '5\'10"'
      },
      labResults: [
        { test: 'Blood Glucose', result: '110 mg/dL', normal: '70-100 mg/dL', status: 'High' },
        { test: 'Cholesterol', result: '200 mg/dL', normal: '<200 mg/dL', status: 'Normal' }
      ],
      notes: 'Patient shows signs of early hypertension. Recommend dietary changes and regular exercise.',
      attachments: ['blood_test_results.pdf', 'ecg_report.pdf']
    },
    {
      id: 2,
      title: 'Chest X-Ray Report',
      type: 'imaging',
      doctor: 'Dr. Michael Chen',
      specialization: 'Radiology',
      date: '2024-01-15',
      diagnosis: ['Normal chest X-ray'],
      treatment: 'No treatment required',
      vitalSigns: {},
      labResults: [],
      notes: 'Chest X-ray shows clear lungs with no signs of infection or abnormalities.',
      attachments: ['chest_xray_jan2024.pdf']
    },
    {
      id: 3,
      title: 'Blood Work - Routine Panel',
      type: 'lab-report',
      doctor: 'Dr. Emily Rodriguez',
      specialization: 'Laboratory Medicine',
      date: '2024-01-10',
      diagnosis: ['Normal blood work'],
      treatment: 'Continue current medications',
      vitalSigns: {},
      labResults: [
        { test: 'Hemoglobin', result: '14.2 g/dL', normal: '12-16 g/dL', status: 'Normal' },
        { test: 'White Blood Cells', result: '7,200/μL', normal: '4,000-11,000/μL', status: 'Normal' },
        { test: 'Platelets', result: '250,000/μL', normal: '150,000-450,000/μL', status: 'Normal' }
      ],
      notes: 'All blood parameters within normal limits. Continue current treatment plan.',
      attachments: ['blood_panel_jan2024.pdf']
    },
    {
      id: 4,
      title: 'Cardiology Consultation',
      type: 'consultation',
      doctor: 'Dr. James Wilson',
      specialization: 'Cardiology',
      date: '2024-01-05',
      diagnosis: ['Mild mitral valve regurgitation'],
      treatment: 'Monitor with annual echocardiogram',
      vitalSigns: {
        bloodPressure: '135/85 mmHg',
        heartRate: '68 bpm'
      },
      labResults: [],
      notes: 'Echocardiogram shows mild mitral valve regurgitation. No immediate intervention required.',
      attachments: ['echo_report_jan2024.pdf', 'ekg_results.pdf']
    }
  ];

  const recordTypes = [
    { key: 'all', label: 'All Records', icon: FileText },
    { key: 'consultation', label: 'Consultations', icon: User },
    { key: 'lab-report', label: 'Lab Reports', icon: Activity },
    { key: 'imaging', label: 'Imaging', icon: Eye }
  ];

  const filteredRecords = medicalRecords.filter(record => {
    const matchesSearch = record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.doctor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.diagnosis.some(d => d.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesTab = activeTab === 'all' || record.type === activeTab;

    return matchesSearch && matchesTab;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Normal': return 'text-green-600 bg-green-100';
      case 'High': return 'text-red-600 bg-red-100';
      case 'Low': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const RecordCard = ({ record }) => (
    <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <div className="bg-primary-100 p-2 rounded-lg">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{record.title}</h3>
            <p className="text-xs sm:text-sm text-gray-600 truncate">by {record.doctor}</p>
          </div>
        </div>
        <span className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium capitalize whitespace-nowrap ml-2">
          {record.type.replace('-', ' ')}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-xs sm:text-sm text-gray-600">
          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
          {record.date}
        </div>
        <div className="flex items-center text-xs sm:text-sm text-gray-600">
          <User className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
          <span className="truncate">{record.specialization}</span>
        </div>
      </div>

      <div className="mb-4">
        <h4 className="font-medium text-gray-900 mb-2 text-sm sm:text-base">Diagnosis</h4>
        <div className="flex flex-wrap gap-1 sm:gap-2">
          {record.diagnosis.map((diag, index) => (
            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
              {diag}
            </span>
          ))}
        </div>
      </div>

      {record.attachments.length > 0 && (
        <div className="mb-4">
          <h4 className="font-medium text-gray-900 mb-2 text-sm sm:text-base">Attachments ({record.attachments.length})</h4>
          <div className="flex flex-wrap gap-1 sm:gap-2">
            {record.attachments.map((attachment, index) => (
              <span key={index} className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded truncate">
                {attachment}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
        <button
          onClick={() => setSelectedRecord(record)}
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

  const RecordModal = ({ record, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">{record.title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-3">Doctor Information</h3>
              <div className="space-y-2">
                <p><span className="font-medium">Name:</span> {record.doctor}</p>
                <p><span className="font-medium">Specialization:</span> {record.specialization}</p>
                <p><span className="font-medium">Date:</span> {record.date}</p>
              </div>
            </div>

            {Object.keys(record.vitalSigns).length > 0 && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-gray-900 mb-3">Vital Signs</h3>
                <div className="space-y-2">
                  {Object.entries(record.vitalSigns).map(([key, value]) => (
                    <p key={key}>
                      <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span> {value}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Diagnosis */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Diagnosis</h3>
            <div className="flex flex-wrap gap-2">
              {record.diagnosis.map((diag, index) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {diag}
                </span>
              ))}
            </div>
          </div>

          {/* Treatment */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Treatment</h3>
            <p className="text-gray-700">{record.treatment}</p>
          </div>

          {/* Lab Results */}
          {record.labResults.length > 0 && (
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Lab Results</h3>
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Test</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Result</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Normal Range</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {record.labResults.map((result, index) => (
                      <tr key={index} className="border-t border-gray-200">
                        <td className="px-4 py-2 text-sm text-gray-900">{result.test}</td>
                        <td className="px-4 py-2 text-sm text-gray-900">{result.result}</td>
                        <td className="px-4 py-2 text-sm text-gray-600">{result.normal}</td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(result.status)}`}>
                            {result.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Notes</h3>
            <p className="text-gray-700">{record.notes}</p>
          </div>

          {/* Attachments */}
          {record.attachments.length > 0 && (
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Attachments</h3>
              <div className="grid grid-cols-2 gap-2">
                {record.attachments.map((attachment, index) => (
                  <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg">
                    <FileText className="w-5 h-5 text-gray-400 mr-3" />
                    <span className="text-sm text-gray-700 flex-1">{attachment}</span>
                    <button className="text-primary-600 hover:text-primary-700">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            <Download className="w-4 h-4 mr-2" />
            Download All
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
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Medical Records</h1>
        <p className="text-gray-600 text-sm sm:text-base">Access your complete medical history and reports</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col space-y-4 xl:flex-row xl:items-center xl:justify-between xl:space-y-0">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {recordTypes.map((type) => {
              const Icon = type.icon;
              const count = type.key === 'all' ? medicalRecords.length : medicalRecords.filter(r => r.type === type.key).length;
              return (
                <button
                  key={type.key}
                  onClick={() => setActiveTab(type.key)}
                  className={`flex items-center px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                    activeTab === type.key
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  {type.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 sm:pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm sm:text-base w-full sm:w-auto"
            />
          </div>
        </div>
      </div>

      {/* Records Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {filteredRecords.map((record) => (
          <RecordCard key={record.id} record={record} />
        ))}
      </div>

      {filteredRecords.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 sm:p-12 text-center">
          <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No records found</h3>
          <p className="text-gray-600 text-sm sm:text-base">
            {searchTerm ? 'Try adjusting your search terms' : 'You don\'t have any medical records yet'}
          </p>
        </div>
      )}

      {/* Record Detail Modal */}
      {selectedRecord && (
        <RecordModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
};

export default MedicalRecords;