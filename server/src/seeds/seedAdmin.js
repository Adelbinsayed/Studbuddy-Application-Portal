import { Admin, Student, Agent, UniversityStaff, User } from '../models/User.js';
import { logger } from '../utils/logger.js';

/**
 * Seeds or updates preseeded demo accounts for easy system testing:
 * 1. Super Admin:  Sadmin   / sadmin123   (sadmin@studybuddy.com)
 * 2. Student:      student  / student123  (student@studybuddy.com)
 * 3. Agent 1:      agent1   / agent1123   (agent1@studybuddy.com)
 * 4. Agent 2:      agent2   / agent2123   (agent2@studybuddy.com)
 * 5. University:   university / university123 (university@studybuddy.com)
 */
export async function seedAdmin() {
  try {
    const accounts = [
      {
        type: Admin,
        role: 'admin',
        email: 'sadmin@studybuddy.com',
        username: 'sadmin',
        password: 'sadmin123',
        data: { fullName: 'Super Admin', status: 'active' },
      },
      {
        type: Student,
        role: 'student',
        email: 'student@studybuddy.com',
        username: 'student',
        password: 'student123',
        data: { fullName: 'Demo Student', status: 'active' },
      },
      {
        type: Agent,
        role: 'agent',
        email: 'agent1@studybuddy.com',
        username: 'agent1',
        password: 'agent1123',
        data: { agencyName: 'Dhaka Global Education Ltd', contactPerson: 'Agent One', status: 'active', kycStatus: 'verified' },
      },
      {
        type: Agent,
        role: 'agent',
        email: 'agent2@studybuddy.com',
        username: 'agent2',
        password: 'agent2123',
        data: { agencyName: 'Chittagong Overseas Consultancy', contactPerson: 'Agent Two', status: 'active', kycStatus: 'verified' },
      },
      {
        type: UniversityStaff,
        role: 'university',
        email: 'university@studybuddy.com',
        username: 'university',
        password: 'university123',
        data: { fullName: 'University Admissions Staff', status: 'active' },
      },
    ];

    for (const acc of accounts) {
      const passwordHash = await User.hashPassword(acc.password);
      
      // Upsert account by email
      const existing = await User.findOne({ email: acc.email });
      if (!existing) {
        await acc.type.create({
          email: acc.email,
          passwordHash,
          status: 'active',
          ...acc.data,
        });
        logger.info(`✅ Preseeded account created: ${acc.username} (${acc.email})`);
      } else {
        existing.passwordHash = passwordHash;
        existing.status = 'active';
        await existing.save();
        logger.info(`🔄 Updated password for preseeded account: ${acc.username} (${acc.email})`);
      }
    }
  } catch (error) {
    logger.error(`❌ Error seeding demo accounts: ${error.message}`);
  }
}
