// src/components/shared/CityInput.tsx
import { useState, useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';

const INDIA_CITIES = [
  'Ambala, Haryana','Faridabad, Haryana','Gurugram, Haryana','Hisar, Haryana',
  'Rohtak, Haryana','Karnal, Haryana','Sonipat, Haryana','Yamunanagar, Haryana',
  'Panipat, Haryana','Bhiwani, Haryana','Bahadurgarh, Haryana','Jind, Haryana',
  'Kaithal, Haryana','Rewari, Haryana','Palwal, Haryana','Sirsa, Haryana',
  'Fatehabad, Haryana','Narnaul, Haryana','Jhajjar, Haryana','Panchkula, Haryana',
  'Nuh, Haryana','Kurukshetra, Haryana','Hansi, Haryana','Charkhi Dadri, Haryana',
  'Chandigarh, Chandigarh','New Delhi, Delhi','Delhi, Delhi','Noida, Uttar Pradesh',
  'Ghaziabad, Uttar Pradesh','Meerut, Uttar Pradesh','Agra, Uttar Pradesh',
  'Mathura, Uttar Pradesh','Lucknow, Uttar Pradesh','Hapur, Uttar Pradesh',
  'Amritsar, Punjab','Ludhiana, Punjab','Jalandhar, Punjab','Patiala, Punjab',
  'Bathinda, Punjab','Mohali, Punjab','Zirakpur, Punjab',
  'Jaipur, Rajasthan','Jodhpur, Rajasthan','Alwar, Rajasthan','Bikaner, Rajasthan',
  'Shimla, Himachal Pradesh','Manali, Himachal Pradesh','Solan, Himachal Pradesh',
  'Dehradun, Uttarakhand','Haridwar, Uttarakhand','Rishikesh, Uttarakhand',
  'Mumbai, Maharashtra','Bengaluru, Karnataka','Chennai, Tamil Nadu',
  'Hyderabad, Telangana','Kolkata, West Bengal','Pune, Maharashtra',
  'Ahmedabad, Gujarat','Bhopal, Madhya Pradesh','Indore, Madhya Pradesh',
  'Patna, Bihar','Kochi, Kerala','Nagpur, Maharashtra',
];

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export default function CityInput({ label, value, onChange, placeholder }: Props) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setQuery(value); }, [value]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleChange = (v: string) => {
    setQuery(v);
    if (v.length >= 2) {
      setSuggestions(INDIA_CITIES.filter(c => c.toLowerCase().includes(v.toLowerCase())).slice(0, 8));
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  const handleSelect = (city: string) => {
    setQuery(city);
    onChange(city);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</label>
      <div className="relative">
        <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-600" />
        <input
          value={query}
          onChange={e => handleChange(e.target.value)}
          onFocus={() => query.length >= 2 && setOpen(true)}
          placeholder={placeholder ?? `Search ${label}`}
          className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {query && (
          <button onClick={() => { setQuery(''); onChange(''); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <X size={14} />
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-56 overflow-auto">
          {suggestions.map(city => {
            const [name, state] = city.split(', ');
            return (
              <li
                key={city}
                onMouseDown={() => handleSelect(city)}
                className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 cursor-pointer"
              >
                <MapPin size={13} className="text-blue-500 flex-shrink-0" />
                <span className="text-sm text-gray-800 dark:text-gray-100">{name}</span>
                <span className="text-xs text-gray-400 ml-auto">{state}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
