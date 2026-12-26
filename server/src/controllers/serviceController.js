import { ServiceListing } from '../models/ServiceListing.js';
import { successResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Get Service Listings with category and country filters
 * GET /api/services
 */
export async function getServices(req, res, next) {
  try {
    const { category, country } = req.query;
    const query = { isActive: true };

    if (category) query.category = new RegExp(`^${category}$`, 'i');
    if (country) query.country = new RegExp(`^${country}$`, 'i');

    let services = await ServiceListing.find(query).sort({ priceBDT: 1 }).lean();

    // Auto seed default ancillary services if collection is empty
    if (services.length === 0 && !category && !country) {
      await seedDefaultServices();
      services = await ServiceListing.find(query).sort({ priceBDT: 1 }).lean();
    }

    return successResponse(res, services, 'Services marketplace listings fetched');
  } catch (error) {
    next(error);
  }
}

/**
 * Seed initial ancillary service listings
 */
async function seedDefaultServices() {
  const defaults = [
    {
      title: 'Kuala Lumpur Premium Student Hostel',
      category: 'hostel',
      country: 'Malaysia',
      description: 'Fully furnished air-conditioned rooms near Sunway and APU campus. High-speed WiFi & security included.',
      priceBDT: 18000, // ~MYR 700 / month
      providerName: 'KL Student Stay Co.',
      contactPhone: '+8801805758888',
      imageUrl: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80',
      isFreeTier: true,
    },
    {
      title: 'Overseas Student Health & Medical Cover (OSHC)',
      category: 'insurance',
      country: 'Australia',
      description: 'Mandatory visa health cover compliant with Australian Department of Home Affairs guidelines.',
      priceBDT: 45000,
      providerName: 'Allianz Global Assistance',
      contactPhone: '+8801805758888',
      imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
      isFreeTier: true,
    },
    {
      title: 'London Zone 2 Student Accommodation',
      category: 'housing',
      country: 'UK',
      description: 'En-suite studio apartments with gym and study lounge near University of Greenwich.',
      priceBDT: 85000, // per month
      providerName: 'Unite Students UK',
      contactPhone: '+8801805758888',
      imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
      isFreeTier: true,
    },
    {
      title: 'KLIA Airport Pickup & Welcome Orientation',
      category: 'pickup',
      country: 'Malaysia',
      description: 'Personal greeting at Kuala Lumpur International Airport, private transport to hostel, local SIM setup.',
      priceBDT: 5000,
      providerName: 'StudyBuddy Student Support BD',
      contactPhone: '+8801805758888',
      imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80',
      isFreeTier: true,
    },
  ];

  await ServiceListing.insertMany(defaults);
}
