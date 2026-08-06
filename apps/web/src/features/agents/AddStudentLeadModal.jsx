import React, { useState } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import GlassButton from '../../components/ui/GlassButton';

export default function AddStudentLeadModal({ onClose, onSubmit, isSubmitting }) {
  // Form State matching exact HTML form fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dob: '',
    gender: 'Male',
    mstatus: 'Unmarried',
    mobile: '',
    passport_no: '',
    address: '',
    // Educational qualification
    edu_level: 'HSC',
    edu_board: '',
    edu_cgpa: '',
    edu_group: 'Science',
    edu_year: '2024',
    // Work Experience
    company: '',
    designation: '',
    experience: '',
    // Language Test & Destination
    test1_type: 'IELTS',
    test1_score: '6.5',
    country1: 'Malaysia',
    city: '',
    preferred_institute: '',
    // Target Study Preferences
    institute_type: 'University',
    study_level: 'Bachelors',
    session_month: 'September',
    session_year: '2026',
    preferred_subjects: ['Computer Science & IT', 'Business & Management'],
    // CRM Metadata
    study_abroad_counselor: 'Md Nayeem Uddin',
    referral_partner: '',
    source: 'Personal Reference',
    follwup_status: 'New Lead',
    priority: 'Normal',
    next_followup_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    next_followup_time: '11:00 AM',
    followup_description: '',
  });

  const [followUpNotesHistory, setFollowUpNotesHistory] = useState([]);
  const [newRemarkDate, setNewRemarkDate] = useState(new Date().toISOString().split('T')[0]);
  const [newRemarkCounselor, setNewRemarkCounselor] = useState('Md Nayeem Uddin');
  const [newRemarkText, setNewRemarkText] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubjectToggle = (subject) => {
    setFormData((prev) => {
      const exists = prev.preferred_subjects.includes(subject);
      const updated = exists
        ? prev.preferred_subjects.filter((s) => s !== subject)
        : [...prev.preferred_subjects, subject];
      return { ...prev, preferred_subjects: updated };
    });
  };

  const handleAddRemark = () => {
    if (!newRemarkText.trim()) return;
    setFollowUpNotesHistory([
      ...followUpNotesHistory,
      {
        date: newRemarkDate,
        counselor: newRemarkCounselor,
        note: newRemarkText,
      },
    ]);
    setNewRemarkText('');
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      followup_notes_history: followUpNotesHistory,
    });
  };

  const allSubjects = [
    'Business & Management',
    'Computer Science & IT',
    'Software Engineering',
    'Cyber Security',
    'Data Science & AI',
    'Engineering (Civil / Mechanical / EEE)',
    'Biomedical Science',
    'Public Health',
    'Nursing & Healthcare',
    'Accounting & Finance',
    'Marketing & Digital Media',
    'Hospitality & Tourism',
    'Law & Legal Studies',
    'Architecture & Design',
    'Supply Chain & Logistics',
    'Economics',
    'Sociology',
    'Psychology',
    'International Relations',
    'Graphic Design & Animation',
    'Media & Communication',
    'Environmental Science',
    'Biotechnology',
    'Microbiology',
    'Pharmacy',
    'Electrical & Electronic Engineering',
    'Mechatronics',
    'Aerospace Engineering',
    'Fashion Design',
    'Human Resource Management',
    'Artificial Intelligence',
    'Game Development',
    'Civil Engineering',
    'Robotics',
    'Food Science & Nutrition',
    'Dentistry',
    'Medicine (MBBS)',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="w-full max-w-4xl bg-[#FCFDFB] rounded-2xl shadow-2xl overflow-hidden border border-brand-border my-8 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-6 bg-brand-primary text-brand-surface flex items-center justify-between sticky top-0 z-20">
          <div>
            <span className="text-xs font-jakarta font-bold text-brand-accent uppercase tracking-wider">
              StudyBuddy CRM Portal
            </span>
            <h3 className="font-jakarta font-extrabold text-2xl text-white">
              📝 New Student Lead Entry
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-md transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-6 overflow-y-auto flex-1 font-satoshi text-xs text-brand-text">
          
          {/* SECTION 1: Personal Information */}
          <div className="bg-brand-bgSubtle p-5 rounded-xl border border-brand-border space-y-4">
            <h4 className="text-brand-primary font-jakarta font-bold text-sm">👤 Personal Information</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="tanvir@example.com"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Date of Birth *</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  required
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Marital Status *</label>
                <select
                  name="mstatus"
                  value={formData.mstatus}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  <option value="Unmarried">Unmarried</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Mobile Number *</label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  required
                  placeholder="+880 1712 345678"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Passport No</label>
                <input
                  type="text"
                  name="passport_no"
                  value={formData.passport_no}
                  onChange={handleInputChange}
                  placeholder="e.g. A12345678"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-text mb-1.5">Present Address</label>
              <textarea
                name="address"
                rows="2"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="House, Road, Area, City, District..."
                className="w-full p-3 bg-white border border-brand-border rounded-md text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>

          {/* SECTION 2: Educational Qualification */}
          <div className="bg-brand-bgSubtle p-5 rounded-xl border border-brand-border space-y-4">
            <h4 className="text-brand-primary font-jakarta font-bold text-sm">🎓 Educational Qualification</h4>
            <div className="bg-white p-4 rounded-lg border border-brand-border space-y-3">
              <div className="text-xs font-bold text-brand-muted uppercase">Highest Education Record</div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-text mb-1.5">Education Level *</label>
                  <select
                    name="edu_level"
                    value={formData.edu_level}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                  >
                    <option value="HSC">HSC</option>
                    <option value="SSC">SSC</option>
                    <option value="O Level">O Level</option>
                    <option value="A Level">A Level</option>
                    <option value="Bachelor">Bachelor</option>
                    <option value="Masters">Masters</option>
                    <option value="Diploma">Diploma</option>
                    <option value="MBBS">MBBS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-text mb-1.5">Board / University *</label>
                  <input
                    type="text"
                    name="edu_board"
                    value={formData.edu_board}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Dhaka Board / NSU"
                    className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-text mb-1.5">CGPA / Result *</label>
                  <input
                    type="text"
                    name="edu_cgpa"
                    value={formData.edu_cgpa}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. 5.00 or 3.75"
                    className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-brand-text mb-1.5">Group / Stream *</label>
                  <select
                    name="edu_group"
                    value={formData.edu_group}
                    onChange={handleInputChange}
                    className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                  >
                    <option value="Science">Science</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Arts">Arts</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-text mb-1.5">Passing Year *</label>
                  <input
                    type="number"
                    name="edu_year"
                    value={formData.edu_year}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. 2024"
                    className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: Work Experience */}
          <div className="bg-brand-bgSubtle p-5 rounded-xl border border-brand-border space-y-4">
            <h4 className="text-brand-primary font-jakarta font-bold text-sm">💼 Work Experience</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Company Name</label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  placeholder="e.g. Grameenphone Ltd"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Designation</label>
                <input
                  type="text"
                  name="designation"
                  value={formData.designation}
                  onChange={handleInputChange}
                  placeholder="e.g. Software Engineer"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Years of Experience</label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleInputChange}
                  placeholder="e.g. 2"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: Language Test & Destination Country Cascade */}
          <div className="bg-brand-accent/10 border-2 border-brand-accent p-5 rounded-xl space-y-4">
            <h4 className="text-brand-primary font-jakarta font-bold text-sm">🏛️ Language Test & Destination Country Cascade</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Language Test Type</label>
                <select
                  name="test1_type"
                  value={formData.test1_type}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="">No Test / Select Test</option>
                  <option value="IELTS">IELTS</option>
                  <option value="Duolingo">Duolingo</option>
                  <option value="PTE">PTE</option>
                  <option value="TOEFL">TOEFL</option>
                  <option value="GRE">GRE</option>
                  <option value="GMAT">GMAT</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Test Score Band</label>
                <input
                  type="text"
                  name="test1_score"
                  value={formData.test1_score}
                  onChange={handleInputChange}
                  placeholder="e.g. 6.5 or 115"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Destination Country *</label>
                <select
                  name="country1"
                  value={formData.country1}
                  onChange={handleInputChange}
                  required
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text font-bold"
                >
                  <option value="Malaysia">Malaysia</option>
                  <option value="UK">UK</option>
                  <option value="USA">USA</option>
                  <option value="Australia">Australia</option>
                  <option value="Canada">Canada</option>
                  <option value="Germany">Germany</option>
                  <option value="Europe (General)">Europe (General)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Target City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="e.g. Kuala Lumpur / London"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Preferred University</label>
                <input
                  type="text"
                  name="preferred_institute"
                  value={formData.preferred_institute}
                  onChange={handleInputChange}
                  placeholder="e.g. University of Malaya"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: Target Study Preferences */}
          <div className="bg-brand-bgSubtle p-5 rounded-xl border border-brand-border space-y-4">
            <h4 className="text-brand-primary font-jakarta font-bold text-sm">🎯 Target Study Preferences</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Target Institute Type</label>
                <select
                  name="institute_type"
                  value={formData.institute_type}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="University">University</option>
                  <option value="College">College</option>
                  <option value="Institute">Institute</option>
                  <option value="TAFE">TAFE</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Target Study Level</label>
                <select
                  name="study_level"
                  value={formData.study_level}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="Bachelors">Bachelors</option>
                  <option value="Masters">Masters</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Foundation">Foundation</option>
                  <option value="PHD">PHD</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Target Session Month</label>
                <select
                  name="session_month"
                  value={formData.session_month}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="January">January</option>
                  <option value="February">February</option>
                  <option value="May">May</option>
                  <option value="July">July</option>
                  <option value="September">September</option>
                  <option value="October">October</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Target Session Year</label>
                <select
                  name="session_year"
                  value={formData.session_year}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                  <option value="2029">2029</option>
                </select>
              </div>
            </div>

            {/* Preferred Subjects Checklist */}
            <div className="pt-2">
              <label className="text-xs font-bold text-brand-text mb-2 block">Preferred Subjects</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-40 overflow-y-auto bg-white p-3 rounded-lg border border-brand-border">
                {allSubjects.map((subject) => {
                  const isChecked = formData.preferred_subjects.includes(subject);
                  return (
                    <label key={subject} className="text-xs flex items-center gap-2 cursor-pointer select-none text-brand-text">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleSubjectToggle(subject)}
                        className="rounded border-brand-border text-brand-primary focus:ring-brand-primary"
                      />
                      <span>{subject}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* SECTION 6: Assigned Counselor & CRM Source */}
          <div className="bg-brand-bgSubtle p-5 rounded-xl border border-brand-border space-y-4">
            <h4 className="text-brand-primary font-jakarta font-bold text-sm">👔 Assigned Counselor & CRM Source</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Assigned Counselor</label>
                <select
                  name="study_abroad_counselor"
                  value={formData.study_abroad_counselor}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="Md Nayeem Uddin">Md Nayeem Uddin</option>
                  <option value="Md Saeem Uddin">Md Saeem Uddin</option>
                  <option value="Salman Juhayer">Salman Juhayer</option>
                  <option value="Adel Mohd Sayed">Adel Mohd Sayed</option>
                  <option value="Counselor 1">Counselor 1</option>
                  <option value="Counselor 2">Counselor 2</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Referral Partner</label>
                <input
                  type="text"
                  name="referral_partner"
                  value={formData.referral_partner}
                  onChange={handleInputChange}
                  placeholder="Partner / Agency Name"
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Source *</label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleInputChange}
                  required
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="Personal Reference">Personal Reference</option>
                  <option value="Facebook Boost">Facebook Boost</option>
                  <option value="Walk in">Walk in</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Previous Students">Previous Students</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Lead Status / Pipeline Stage</label>
                <select
                  name="follwup_status"
                  value={formData.follwup_status}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="New Lead">New Lead</option>
                  <option value="Counselling">Counselling</option>
                  <option value="Docs Requested">Docs Requested</option>
                  <option value="Applied">Applied</option>
                  <option value="Offer Received">Offer Received</option>
                  <option value="Visa Lodged">Visa Lodged</option>
                  <option value="Visa Granted">Visa Granted</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Priority</label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Hot">🔥 Hot</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-text mb-1.5">Next Follow-up Date *</label>
                <input
                  type="date"
                  name="next_followup_date"
                  value={formData.next_followup_date}
                  onChange={handleInputChange}
                  required
                  className="w-full h-10 px-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-text mb-1.5">Counselor Interaction Notes</label>
              <textarea
                name="followup_description"
                rows="3"
                value={formData.followup_description}
                onChange={handleInputChange}
                placeholder="Notes on student background, requirements, budget..."
                className="w-full p-3 bg-white border border-brand-border rounded-md text-sm text-brand-text"
              />
            </div>

            {/* Follow-Up History Sub-section */}
            <div className="pt-2 border-t border-brand-border">
              <h5 className="text-brand-primary font-bold text-xs mb-2">📅 Follow-Up History & Remarks</h5>
              
              {followUpNotesHistory.length > 0 && (
                <div className="space-y-2 mb-3">
                  {followUpNotesHistory.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-white rounded-md border border-brand-border text-xs flex justify-between">
                      <div>
                        <strong className="text-brand-text">{item.counselor}:</strong> {item.note}
                      </div>
                      <span className="text-brand-muted text-[10px]">{item.date}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-white p-3 rounded-lg border border-brand-border flex flex-col sm:flex-row gap-2 items-center">
                <input
                  type="date"
                  value={newRemarkDate}
                  onChange={(e) => setNewRemarkDate(e.target.value)}
                  className="h-8 px-2 border rounded text-xs bg-white"
                />
                <input
                  type="text"
                  placeholder="Write a short remark..."
                  value={newRemarkText}
                  onChange={(e) => setNewRemarkText(e.target.value)}
                  className="h-8 px-3 border rounded text-xs flex-1 w-full bg-white"
                />
                <GlassButton type="button" variant="secondary" size="sm" onClick={handleAddRemark}>
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Note
                </GlassButton>
              </div>
            </div>
          </div>

          {/* Form Controls */}
          <div className="pt-4 flex justify-end gap-3 sticky bottom-0 bg-[#FCFDFB] border-t border-brand-border py-3">
            <GlassButton type="button" variant="outline" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="secondary" disabled={isSubmitting}>
              <Save className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Registering Lead...' : 'Submit & Register Lead'}
            </GlassButton>
          </div>

        </form>
      </div>
    </div>
  );
}
