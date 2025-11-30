import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  Plus,
  Home,
  Globe,
} from "lucide-react";
import { useAuth } from "../context/authContext";
import { api } from "../Api";
import countries from "countries-and-timezones";

const Dashboard = () => {
  const { token } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    gender: "male",
    email: "",
    country: "",
    city: "",
    bio: "",
  });
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [cities, setCities] = useState([]);
  const [allCountries, setAllCountries] = useState([]);

  // Initialize countries data
  useEffect(() => {
    const countriesData = countries.getAllCountries();
    const formattedCountries = Object.values(countriesData)
      .map((country) => ({
        code: country._id,
        name: country.name,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    setAllCountries(formattedCountries);
  }, []);

  // Get cities for selected country
  const getCitiesForCountry = (countryCode) => {
    const majorCitiesByCountry = {
      US: [
        "New York",
        "Los Angeles",
        "Chicago",
        "Houston",
        "Phoenix",
        "Philadelphia",
        "San Antonio",
        "San Diego",
        "Dallas",
        "San Jose",
      ],
      CA: [
        "Toronto",
        "Vancouver",
        "Montreal",
        "Calgary",
        "Edmonton",
        "Ottawa",
        "Winnipeg",
        "Quebec City",
        "Hamilton",
        "Halifax",
      ],
      GB: [
        "London",
        "Manchester",
        "Birmingham",
        "Liverpool",
        "Glasgow",
        "Edinburgh",
        "Bristol",
        "Leeds",
        "Sheffield",
        "Newcastle",
      ],
      AU: [
        "Sydney",
        "Melbourne",
        "Brisbane",
        "Perth",
        "Adelaide",
        "Gold Coast",
        "Canberra",
        "Hobart",
        "Darwin",
        "Wollongong",
      ],
      DE: [
        "Berlin",
        "Hamburg",
        "Munich",
        "Cologne",
        "Frankfurt",
        "Stuttgart",
        "Düsseldorf",
        "Dortmund",
        "Essen",
        "Leipzig",
      ],
      FR: [
        "Paris",
        "Marseille",
        "Lyon",
        "Toulouse",
        "Nice",
        "Nantes",
        "Strasbourg",
        "Montpellier",
        "Bordeaux",
        "Lille",
      ],
      JP: [
        "Tokyo",
        "Osaka",
        "Kyoto",
        "Yokohama",
        "Nagoya",
        "Sapporo",
        "Kobe",
        "Fukuoka",
        "Kawasaki",
        "Hiroshima",
      ],
      IN: [
        "Mumbai",
        "Delhi",
        "Bangalore",
        "Hyderabad",
        "Chennai",
        "Kolkata",
        "Pune",
        "Ahmedabad",
        "Jaipur",
        "Surat",
      ],
      CN: [
        "Beijing",
        "Shanghai",
        "Guangzhou",
        "Shenzhen",
        "Chengdu",
        "Xi'an",
        "Hangzhou",
        "Chongqing",
        "Wuhan",
        "Tianjin",
      ],
      BR: [
        "São Paulo",
        "Rio de Janeiro",
        "Brasília",
        "Salvador",
        "Fortaleza",
        "Belo Horizonte",
        "Manaus",
        "Curitiba",
        "Recife",
        "Porto Alegre",
      ],
      PK: [
        "Karachi",
        "Lahore",
        "Islamabad",
        "Rawalpindi",
        "Faisalabad",
        "Multan",
        "Peshawar",
        "Quetta",
        "Sialkot",
        "Gujranwala",
        "Hyderabad",
        "Sargodha",
        "Bahawalpur",
        "Sukkur",
        "Larkana",
        "Sheikhupura",
        "Mardan",
        "Gujrat",
        "Abbottabad",
        "Sahiwal",
      ],
      AE: [
        "Dubai",
        "Abu Dhabi",
        "Sharjah",
        "Al Ain",
        "Ajman",
        "Ras Al Khaimah",
        "Fujairah",
      ],
      SA: ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam", "Tabuk", "Taif"],
      TR: ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya", "Konya", "Adana"],
      EG: [
        "Cairo",
        "Alexandria",
        "Giza",
        "Shubra El-Kheima",
        "Port Said",
        "Suez",
      ],
      ZA: [
        "Johannesburg",
        "Cape Town",
        "Durban",
        "Pretoria",
        "Port Elizabeth",
        "Bloemfontein",
      ],
      NG: ["Lagos", "Abuja", "Kano", "Ibadan", "Port Harcourt", "Benin City"],
      KE: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Malindi"],
    };

    return (
      majorCitiesByCountry[countryCode] || [
        "Karachi",
        "Lahore",
        "Islamabad",
        "Rawalpindi",
        "Faisalabad",
        "Multan",
        "Peshawar",
        "Quetta",
        "Sialkot",
        "Gujranwala",
        "Hyderabad",
        "Sargodha",
        "Bahawalpur",
        "Sukkur",
        "Larkana",
        "Sheikhupura",
        "Mardan",
        "Gujrat",
        "Abbottabad",
        "Sahiwal",
      ]
    );
  };

  // Update cities when country changes
  useEffect(() => {
    if (formData.country) {
      const countryCities = getCitiesForCountry(formData.country);
      setCities(countryCities);
    } else {
      setCities([]);
    }
  }, [formData.country, editingId]);

  // Load addresses from real API when component mounts or token changes
  useEffect(() => {
    const loadAddresses = async () => {
      if (!token) return;

      setLoading(true);
      setApiError("");
      try {
        const data = await api.getAddresses(token);
        setAddresses(data);
      } catch (err) {
        setApiError(err.message || "Failed to load addresses from server");
        console.error("API Error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAddresses();
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setFormError("");
    setApiError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.country ||
      !formData.city
    ) {
      setFormError("Please fill in all required fields");
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormError("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setApiError("");
    try {
      if (editingId) {
        // Update existing address via API
        const updatedAddress = await api.updateAddress(
          editingId,
          formData,
          token
        );
        setAddresses(
          addresses.map((addr) =>
            addr._id === editingId ? updatedAddress : addr
          )
        );
        setEditingId(null);
      } else {
        // Create new address via API
        const newAddress = await api.createAddress(formData, token);
        setAddresses([...addresses, newAddress]);
      }

      // Reset form
      setFormData({
        name: "",
        gender: "male",
        email: "",
        country: "",
        city: "",
        bio: "",
      });
    } catch (err) {
      // Enhanced error handling
      const errorMessage = err.response?.data?.error || err.message || "Operation failed";
      
      if (errorMessage.toLowerCase().includes("email") && 
          errorMessage.toLowerCase().includes("already")) {
        setApiError("This email address is already registered in the system. Please use a different email.");
      } else {
        setApiError(errorMessage);
      }
      
      console.error('Submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    console.log('Delete clicked for ID:', id);
    
    if (!id || id === 'undefined') {
      setApiError('Invalid address ID');
      return;
    }

    if (!window.confirm("Are you sure you want to delete this address?"))
      return;

    setLoading(true);
    setApiError("");
    try {
      await api.deleteAddress(id, token);
      setAddresses(addresses.filter((addr) => addr._id !== id));
    } catch (err) {
      console.error('Delete error:', err);
      setApiError(err.message || "Failed to delete address");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (address) => {
    console.log("Editing address:", address);

    setEditingId(address._id);

    // First set the form data
    setFormData({
      name: address.name || "",
      gender: address.gender || "male",
      email: address.email || "",
      country: address.country || "",
      city: address.city || "",
      bio: address.bio || "",
    });

    // Then update cities based on the country
    if (address.country) {
      const countryCities = getCitiesForCountry(address.country);
      setCities(countryCities);
    } else {
      setCities([]);
    }

    setApiError("");

    // Scroll to form for better UX
    setTimeout(() => {
      document.querySelector("form")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({
      name: "",
      gender: "male",
      email: "",
      country: "",
      city: "",
      bio: "",
    });
    setApiError("");
  };

  // Get country name from code
  const getCountryName = (countryCode) => {
    // If it's already a country name, return it
    if (countryCode && countryCode.length > 2) {
      return countryCode;
    }

    const country = allCountries.find((c) => c.code === countryCode);
    return country ? country.name : countryCode;
  };

  return (
    <div className="space-y-8">
      {apiError && (
        <div className={`p-4 rounded-lg ${
          apiError.includes("email") && apiError.includes("already") 
            ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
            : "bg-red-50 text-red-700"
        }`}>
          <div className="flex items-center">
            {apiError.includes("email") && apiError.includes("already") && (
              <Mail className="mr-2 text-yellow-600" size={20} />
            )}
            <span>{apiError}</span>
          </div>
          {apiError.includes("email") && apiError.includes("already") && (
            <p className="text-sm mt-2">
              Tip: Each address must have a unique email address. 
              {editingId && " You can keep the original email or choose a different one."}
            </p>
          )}
        </div>
      )}

      {/* Address Form - Connected to real API */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
          {editingId ? (
            <>
              <Pencil className="mr-2 text-indigo-600" size={24} />
              Edit Address
            </>
          ) : (
            <>
              <Plus className="mr-2 text-indigo-600" size={24} />
              Add New Address
            </>
          )}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="text-gray-400" size={20} />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Full name"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>
              <div className="flex space-x-4">
                {["male", "female", "other"].map((gender) => (
                  <label key={gender} className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value={gender}
                      checked={formData.gender === gender}
                      onChange={handleInputChange}
                      className="mr-2 text-indigo-600"
                    />
                    <span className="capitalize">{gender}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="text-gray-400" size={20} />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Email address"
                  required
                />
              </div>
              {editingId && (
                <p className="text-xs text-gray-500 mt-1">
                  Changing email? Make sure it's not used by another address.
                </p>
              )}
            </div>

            {/* Country Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Globe className="text-gray-400" size={20} />
                </div>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white"
                  required
                >
                  <option value="">Select a country</option>
                  {allCountries.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>
              {editingId && formData.country && (
                <p className="text-xs text-green-600 mt-1">
                  Selected: {getCountryName(formData.country)}
                </p>
              )}
            </div>

            {/* City Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="text-gray-400" size={20} />
                </div>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  disabled={!formData.country}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
                  required
                >
                  <option value="">
                    {!formData.country
                      ? "Select country first"
                      : cities.length === 0
                      ? "Loading cities..."
                      : "Select a city"}
                  </option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              {editingId && formData.city && (
                <p className="text-xs text-green-600 mt-1">
                  Selected: {formData.city}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Tell us about yourself..."
              ></textarea>
            </div>
          </div>

          {formError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
              {formError}
            </div>
          )}

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition duration-300 font-medium flex items-center disabled:opacity-50"
            >
              {loading
                ? "Processing..."
                : editingId
                ? "Update Address"
                : "Add Address"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="bg-gray-500 text-white px-6 py-2.5 rounded-lg hover:bg-gray-600 transition duration-300 font-medium disabled:opacity-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Address List - Fetches from real API */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center">
            <Home className="mr-2 text-indigo-600" size={24} />
            Address List
          </h2>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-600">
                Loading addresses from server...
              </p>
            </div>
          ) : addresses.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No addresses found. Add your first address!
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gender
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Country
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    City
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Bio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {addresses.map((address) => (
                  <tr key={address._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <User className="text-indigo-600" size={20} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {address.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                      {address.gender}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {address.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getCountryName(address.country)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {address.city}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                      {address.bio}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleEdit(address)}
                          className="text-indigo-600 hover:text-indigo-900 flex items-center"
                        >
                          <Pencil size={16} />
                          <span className="ml-1">Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(address._id)}
                          className="text-red-600 hover:text-red-900 flex items-center"
                        >
                          <Trash2 size={16} />
                          <span className="ml-1">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;