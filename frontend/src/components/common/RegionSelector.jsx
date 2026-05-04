import React, { useState, useEffect } from 'react';

// Comprehensive Indian states and union territories with their major districts
const STATE_DISTRICT_MAP = {
    // States (28)
    'andhra pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool', 'Rajahmundry', 'Tirupati', 'Kadapa'],
    'arunachal pradesh': ['Itanagar', 'Tawang', 'Ziro', 'Pasighat', 'Tezu', 'Bomdila', 'Naharlagun'],
    'assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Tinsukia', 'Tezpur', 'Bongaigaon'],
    'bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Arrah', 'Bihar Sharif'],
    'chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Jagdalpur', 'Raigarh'],
    'goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda', 'Bicholim'],
    'gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Gandhinagar', 'Junagadh'],
    'haryana': ['Faridabad', 'Gurgaon', 'Hisar', 'Rohtak', 'Panipat', 'Karnal', 'Sonipat', 'Yamunanagar'],
    'himachal pradesh': ['Shimla', 'Dharamshala', 'Solan', 'Mandi', 'Kullu', 'Hamirpur', 'Una', 'Bilaspur'],
    'jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar', 'Hazaribagh', 'Giridih', 'Ramgarh'],
    'karnataka': ['Bengaluru', 'Mysuru', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga', 'Davanagere', 'Shivamogga'],
    'kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam', 'Palakkad', 'Alappuzha', 'Kannur'],
    'madhya pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Dewas', 'Satna'],
    'maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur'],
    'manipur': ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur', 'Kakching', 'Ukhrul'],
    'meghalaya': ['Shillong', 'Tura', 'Jowai', 'Nongstoin', 'Baghmara', 'Williamnagar'],
    'mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip', 'Kolasib', 'Saiha'],
    'nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha', 'Zunheboto'],
    'odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Bhadrak'],
    'punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Pathankot', 'Hoshiarpur'],
    'rajasthan': ['Jaipur', 'Jodhpur', 'Kota', 'Bikaner', 'Udaipur', 'Ajmer', 'Bhilwara', 'Alwar'],
    'sikkim': ['Gangtok', 'Namchi', 'Gyalshing', 'Mangan', 'Rangpo', 'Jorethang'],
    'tamil nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Vellore', 'Erode'],
    'telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar', 'Ramagundam', 'Mahbubnagar', 'Nalgonda'],
    'tripura': ['Agartala', 'Dharmanagar', 'Udaipur', 'Kailasahar', 'Belonia', 'Khowai'],
    'uttar pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj', 'Ghaziabad', 'Meerut', 'Bareilly'],
    'uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur', 'Kashipur', 'Rishikesh', 'Nainital'],
    'west bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman', 'Malda', 'Baharampur'],

    // Union Territories (8)
    'andaman and nicobar islands': ['Port Blair', 'Car Nicobar', 'Diglipur', 'Mayabunder', 'Rangat'],
    'chandigarh': ['Chandigarh'],
    'dadra and nagar haveli and daman and diu': ['Daman', 'Diu', 'Silvassa'],
    'delhi': ['Central Delhi', 'South Delhi', 'North Delhi', 'East Delhi', 'West Delhi', 'New Delhi', 'North East Delhi', 'North West Delhi', 'South East Delhi', 'South West Delhi', 'Shahdara'],
    'jammu and kashmir': ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla', 'Udhampur', 'Kathua', 'Rajouri', 'Pulwama'],
    'ladakh': ['Leh', 'Kargil'],
    'lakshadweep': ['Kavaratti', 'Agatti', 'Amini', 'Andrott', 'Minicoy'],
    'puducherry': ['Puducherry', 'Karaikal', 'Mahe', 'Yanam']
};

// State display names mapping
const STATE_DISPLAY_NAMES = {
    // States
    'andhra pradesh': 'Andhra Pradesh',
    'arunachal pradesh': 'Arunachal Pradesh',
    'assam': 'Assam',
    'bihar': 'Bihar',
    'chhattisgarh': 'Chhattisgarh',
    'goa': 'Goa',
    'gujarat': 'Gujarat',
    'haryana': 'Haryana',
    'himachal pradesh': 'Himachal Pradesh',
    'jharkhand': 'Jharkhand',
    'karnataka': 'Karnataka',
    'kerala': 'Kerala',
    'madhya pradesh': 'Madhya Pradesh',
    'maharashtra': 'Maharashtra',
    'manipur': 'Manipur',
    'meghalaya': 'Meghalaya',
    'mizoram': 'Mizoram',
    'nagaland': 'Nagaland',
    'odisha': 'Odisha',
    'punjab': 'Punjab',
    'rajasthan': 'Rajasthan',
    'sikkim': 'Sikkim',
    'tamil nadu': 'Tamil Nadu',
    'telangana': 'Telangana',
    'tripura': 'Tripura',
    'uttar pradesh': 'Uttar Pradesh',
    'uttarakhand': 'Uttarakhand',
    'west bengal': 'West Bengal',

    // Union Territories
    'andaman and nicobar islands': 'Andaman and Nicobar Islands',
    'chandigarh': 'Chandigarh',
    'dadra and nagar haveli and daman and diu': 'Dadra and Nagar Haveli and Daman and Diu',
    'delhi': 'Delhi',
    'jammu and kashmir': 'Jammu and Kashmir',
    'ladakh': 'Ladakh',
    'lakshadweep': 'Lakshadweep',
    'puducherry': 'Puducherry'
};


const RegionSelector = ({
    onRegionChange,
    initialState = '',
    initialDistrict = '',
    showReset = true,
    size = 'medium'
}) => {
    // State and district selection
    const [selectedState, setSelectedState] = useState(initialState.toLowerCase());
    const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict);
    const [availableDistricts, setAvailableDistricts] = useState([]);

    // Loading state for API calls
    const [loading, setLoading] = useState(false);

    // Error state
    const [error, setError] = useState('');

    // Size-based styling
    const sizeClasses = {
        small: 'text-sm',
        medium: 'text-base',
        large: 'text-lg'
    };

    const inputClasses = {
        small: 'px-3 py-2',
        medium: 'px-4 py-3',
        large: 'px-5 py-4'
    };

    // Update available districts when state changes
    useEffect(() => {
        if (selectedState) {
            const districts = STATE_DISTRICT_MAP[selectedState] || [];
            setAvailableDistricts(districts);

            // Reset district if not in new list
            if (districts.length > 0 && !districts.includes(selectedDistrict)) {
                setSelectedDistrict('');
            }
        } else {
            setAvailableDistricts([]);
            setSelectedDistrict('');
        }
    }, [selectedState, selectedDistrict]);

    // Notify parent component of region changes
    useEffect(() => {
        if (selectedState && selectedDistrict) {
            if (onRegionChange) {
                onRegionChange({
                    state: selectedState,
                    district: selectedDistrict,
                    stateDisplay: STATE_DISPLAY_NAMES[selectedState] || selectedState
                });
            }
        }
    }, [selectedState, selectedDistrict, onRegionChange]);

    const handleStateChange = (e) => {
        const newState = e.target.value.toLowerCase();
        setSelectedState(newState);
        setError('');
    };

    const handleDistrictChange = (e) => {
        setSelectedDistrict(e.target.value);
        setError('');
    };

    const handleReset = () => {
        setSelectedState('');
        setSelectedDistrict('');
        setError('');

        if (onRegionChange) {
            onRegionChange({ state: '', district: '' });
        }
    };

    // Get display name for state
    const getStateDisplayName = (stateKey) => {
        return STATE_DISPLAY_NAMES[stateKey] || stateKey.charAt(0).toUpperCase() + stateKey.slice(1);
    };

    return (
        <div className="w-full">
            {/* Region Selection Header */}
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Region Selection
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Select a State and District to view analytics. All data updates based on your selection.
                </p>

                {!selectedState && !selectedDistrict && (
                    <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                            <span className="font-medium">Note:</span> All charts and analytics will remain disabled until you select both State and District.
                        </p>
                    </div>
                )}
            </div>

            {/* Selection Controls */}
            <div className={`glass-card rounded-xl p-6 ${sizeClasses[size]}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* State Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            State
                            <span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                            <select
                                value={selectedState}
                                onChange={handleStateChange}
                                className={`w-full ${inputClasses[size]} bg-white/50 dark:bg-gray-800/50 border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent outline-none transition-all duration-300 appearance-none cursor-pointer`}
                                disabled={loading}
                            >
                                <option value="">Select a State</option>
                                {Object.keys(STATE_DISTRICT_MAP).map((stateKey) => (
                                    <option key={stateKey} value={stateKey}>
                                        {getStateDisplayName(stateKey)}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                        {selectedState && (
                            <p className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {STATE_DISTRICT_MAP[selectedState]?.length || 0} districts available
                            </p>
                        )}
                    </div>

                    {/* District Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            District
                            <span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                            <select
                                value={selectedDistrict}
                                onChange={handleDistrictChange}
                                disabled={!selectedState || loading}
                                className={`w-full ${inputClasses[size]} ${!selectedState ? 'bg-gray-100 dark:bg-gray-800/30 cursor-not-allowed' : 'bg-white/50 dark:bg-gray-800/50 cursor-pointer'} border border-gray-300/50 dark:border-gray-600/50 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent outline-none transition-all duration-300 appearance-none`}
                            >
                                <option value="">
                                    {!selectedState ? 'Select state first' : 'Select a District'}
                                </option>
                                {availableDistricts.map((district) => (
                                    <option key={district} value={district}>
                                        {district}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                        {selectedDistrict && (
                            <p className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                District selected
                            </p>
                        )}
                    </div>
                </div>

                {/* Selected Region Display */}
                {selectedState && selectedDistrict && (
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg animate-fade-in">
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="font-medium text-gray-900 dark:text-white">Selected Region</h4>
                                <div className="mt-1 flex items-center space-x-4">
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                                        <span className="text-sm text-gray-700 dark:text-gray-300">
                                            {getStateDisplayName(selectedState)}
                                        </span>
                                    </div>
                                    <div className="flex items-center">
                                        <div className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></div>
                                        <span className="text-sm text-gray-700 dark:text-gray-300">
                                            {selectedDistrict.charAt(0).toUpperCase() + selectedDistrict.slice(1)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            {showReset && (
                                <button
                                    onClick={handleReset}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    Change Region
                                </button>
                            )}
                        </div>

                        {/* Live Data Indicator */}
                        <div className="mt-3 flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                            <span className="text-xs text-green-700 dark:text-green-400 font-medium">
                                Live analytics enabled for this region
                            </span>
                        </div>
                    </div>
                )}

                {/* Warning for incomplete selection */}
                {(!selectedState || !selectedDistrict) && (
                    <div className="mt-4 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <div className="flex items-start">
                            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                            <div>
                                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                                    Analytics Disabled
                                </p>
                                <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                                    Please select both State and District to view live analytics and charts.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-red-600 dark:text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Usage Instructions */}
            <div className="mt-4 text-xs text-gray-500 dark:text-gray-500">
                <p>
                    <span className="font-medium">How it works:</span> The selected region determines all analytics shown in the dashboard.
                    Charts will automatically update with real data from the selected State and District.
                </p>
            </div>
        </div>
    );
};

/**
 * RegionSelector Component
 * 
 * PURPOSE:
 * This component provides region selection (State and District) for analytics dashboards.
 * All backend analytics depend on these selections.
 * 
 * USAGE:
 * 1. Import in your dashboard component:
 *    import RegionSelector from './components/common/RegionSelector';
 * 
 * 2. Use in your JSX:
 *    <RegionSelector 
 *      onRegionChange={handleRegionChange}
 *      initialState="maharashtra"
 *      initialDistrict="pune"
 *    />
 * 
 * 3. Handle region changes in parent:
 *    const handleRegionChange = ({ state, district, stateDisplay }) => {
 *      // Make API calls with state and district
 *      fetchAnalytics(state, district);
 *    };
 * 
 * 4. Conditionally render analytics based on region:
 *    {region.state && region.district ? (
 *      <AnalyticsCharts state={region.state} district={region.district} />
 *    ) : (
 *      <PlaceholderMessage />
 *    )}
 * 
 * DEPENDENCY:
 * - District dropdown is dependent on State selection
 * - When no state is selected, district dropdown is disabled
 * - Analytics should only be fetched when both state and district are selected
 * 
 * PROPS:
 * - onRegionChange: Function called when region changes (state, district)
 * - initialState: Optional initial state value
 * - initialDistrict: Optional initial district value
 * - showReset: Show reset/change region button (default: true)
 * - size: 'small' | 'medium' | 'large' (default: 'medium')
 * 
 * BACKEND INTEGRATION:
 * All backend endpoints expect state and district parameters:
 * - GET /admin/lifecycle-intelligence?state=&district=
 * - GET /admin/lifecycle-stress-index?state=&district=
 * - GET /admin/resource-recommendation?state=&district=
 * - GET /operator/workload?state=&district=
 * - GET /operator/performance?state=&district=&operator_id=
 */

export default RegionSelector;