import React, { useState, useEffect } from 'react';
import { generateDemoVendorOffers } from '../utils/demoData';

interface VendorOffer {
  id: string;
  vendorName: string;
  items: Array<{
    name: string;
    price: number;
    originalPrice?: number;
    discount?: number;
    unit: string;
  }>;
  specialType: 'discount' | 'special' | 'price_change';
  validUntil?: string;
  createdAt: string;
}

const VendorOffersCard: React.FC = () => {
  const [offers, setOffers] = useState<VendorOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchVendorOffers();
  }, []);

  const fetchVendorOffers = async () => {
    try {
      setLoading(true);
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Use demo data for demonstration
      const demoOffers = generateDemoVendorOffers();
      setOffers(demoOffers);
    } catch (err) {
      setError('Failed to load vendor offers');
    } finally {
      setLoading(false);
    }
  };

  const getSpecialTypeColor = (type: string) => {
    switch (type) {
      case 'discount':
        return 'bg-green-100 text-green-800';
      case 'price_change':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getSpecialTypeLabel = (type: string) => {
    switch (type) {
      case 'discount':
        return 'Discount';
      case 'price_change':
        return 'Price Change';
      default:
        return 'Special';
    }
  };

  if (loading) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Error Loading Offers</h3>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Vendor Offers</h3>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {offers.length} Active
          </span>
        </div>

        {offers.length === 0 ? (
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No Vendor Offers</h3>
            <p className="mt-1 text-sm text-gray-500">Connect your email to start receiving vendor specials</p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700">
                Connect Email
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {offers.slice(0, 3).map((offer) => (
              <div key={offer.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900">{offer.vendorName}</h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSpecialTypeColor(offer.specialType)}`}>
                    {getSpecialTypeLabel(offer.specialType)}
                  </span>
                </div>
                
                <div className="space-y-2">
                  {offer.items.slice(0, 2).map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-gray-900">{item.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">
                          ${item.price.toFixed(2)}/{item.unit}
                        </span>
                        {item.originalPrice && item.discount && (
                          <span className="text-green-600 text-xs">
                            -{item.discount}%
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {offer.items.length > 2 && (
                    <div className="text-xs text-gray-500">
                      +{offer.items.length - 2} more items
                    </div>
                  )}
                </div>
                
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span>
                    Received {new Date(offer.createdAt).toLocaleDateString()}
                  </span>
                  {offer.validUntil && (
                    <span>
                      Valid until {new Date(offer.validUntil).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {offers.length > 3 && (
              <div className="text-center">
                <button className="text-sm text-primary-600 hover:text-primary-500 font-medium">
                  View all {offers.length} offers
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorOffersCard;