// import React from 'react';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import { Calendar } from 'lucide-react';
// import { normalizeDisplayDate } from '../utils/pipDate';

// interface DateInputProps {
//   value: string;
//   onChange: (value: string) => void;
//   placeholder?: string;
//   className?: string;
//   required?: boolean;
//   id?: string;
//   name?: string;
//   minDate?: Date | null | undefined;
//   maxDate?: Date | null | undefined;
//   disabled?: boolean;
// }

// const DateInput: React.FC<DateInputProps> = ({
//   value,
//   onChange,
//   placeholder = 'mm/dd/yy',
//   className = '',
//   required = false,
//   id,
//   name,
//   minDate,
//   maxDate,
//   disabled = false,
// }) => {
//   // Parse the display date to Date object - Changed for MM/dd/yy format
//   const parseDateCorrectly = (dateStr: string): Date | null => {
//     if (!dateStr) return null;
    
//     const parts = dateStr.split('/');
//     if (parts.length !== 3) return null;
    
//     const month = parseInt(parts[0], 10) - 1;
//     const day = parseInt(parts[1], 10);
//     let year = parseInt(parts[2], 10);
//     if (year < 100) year += 2000;
    
//     const localDate = new Date(year, month, day);
//     return localDate;
//   };

//   const selectedDate = parseDateCorrectly(value);

//   // Format date to mm/dd/yy in local timezone
//   const formatToDisplay = (date: Date): string => {
//     const month = (date.getMonth() + 1).toString().padStart(2, '0');
//     const day = date.getDate().toString().padStart(2, '0');
//     const year = date.getFullYear().toString().slice(-2);
//     return `${month}/${day}/${year}`;
//   };

//   const handleDateChange = (date: Date | null) => {
//     if (date && !disabled) {
//       onChange(formatToDisplay(date));
//     } else if (!disabled) {
//       onChange('');
//     }
//   };

//   const adjustMinDate = (): Date | undefined => {
//     if (!minDate) return undefined;
//     return new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
//   };

//   return (
//     <div className="relative">
//       <DatePicker
//         selected={selectedDate}
//         onChange={handleDateChange}
//         onChangeRaw={(event) => {
//           if (!disabled) {
//             const target = event?.target as HTMLInputElement | null;
//             if (target) onChange(target.value);
//           }
//         }}
//         onBlur={(event) => {
//           if (!disabled) {
//             const target = event.target as HTMLInputElement | null;
//             onChange(normalizeDisplayDate(target?.value || ''));
//           }
//         }}
//         placeholderText={placeholder}
//         dateFormat="MM/dd/yyyy"
//         showMonthDropdown
//         showYearDropdown
//         dropdownMode="select"
//         yearDropdownItemNumber={15}
//         scrollableYearDropdown
//         autoComplete="off"
//         required={required}
//         id={id}
//         name={name}
//         minDate={adjustMinDate()}
//         maxDate={maxDate || undefined}
//         className={`w-full border rounded-lg p-2 pl-9 focus:ring-blue-500 focus:border-blue-500 ${className} ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`.trim()}
//         disabled={disabled}
//         readOnly={disabled}
//       />
//       <Calendar className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${disabled ? 'text-gray-400' : 'text-gray-400'}`} />
//     </div>
//   );
// };

// export default DateInput;


// import React from 'react';
// import DatePicker from 'react-datepicker';
// import 'react-datepicker/dist/react-datepicker.css';
// import { Calendar } from 'lucide-react';
// import { normalizeDisplayDate } from '../utils/pipDate';

// interface DateInputProps {
//   value: string;
//   onChange: (value: string) => void;
//   placeholder?: string;
//   className?: string;
//   required?: boolean;
//   id?: string;
//   name?: string;
//   minDate?: Date | null | undefined;
//   maxDate?: Date | null | undefined;
// }

// const DateInput: React.FC<DateInputProps> = ({
//   value,
//   onChange,
//   placeholder = 'dd/mm/yyyy',
//   className = '',
//   required = false,
//   id,
//   name,
//   minDate,
//   maxDate,
// }) => {
//   // Parse the display date to Date object, handling timezone correctly
//   const parseDateCorrectly = (dateStr: string): Date | null => {
//     if (!dateStr) return null;
    
//     const parts = dateStr.split('/');
//     if (parts.length !== 3) return null;
    
//     const day = parseInt(parts[0], 10);
//     const month = parseInt(parts[1], 10) - 1;
//     let year = parseInt(parts[2], 10);
//     if (year < 100) year += 2000;
    
//     // Create date in local timezone (not UTC)
//     const localDate = new Date(year, month, day);
//     return localDate;
//   };

//   const selectedDate = parseDateCorrectly(value);

//   // Format date to dd/mm/yy in local timezone
//   const formatToDisplay = (date: Date): string => {
//     const day = date.getDate().toString().padStart(2, '0');
//     const month = (date.getMonth() + 1).toString().padStart(2, '0');
//     const year = date.getFullYear();
// return `${day}/${month}/${year}`;
//   };

//   const handleDateChange = (date: Date | null) => {
//     if (date) {
//       onChange(formatToDisplay(date));
//     } else {
//       onChange('');
//     }
//   };

//   // Adjust minDate for timezone
//   const adjustMinDate = (): Date | undefined => {
//     if (!minDate) return undefined;
//     // Create a new date without time component
//     return new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
//   };

//   return (
//     <div className="relative">
//       <DatePicker
//         selected={selectedDate}
//         onChange={handleDateChange}
//         onChangeRaw={(event) => {
//           const target = event?.target as HTMLInputElement | null;
//           if (target) onChange(target.value);
//         }}
//         onBlur={(event) => {
//           const target = event.target as HTMLInputElement | null;
//           onChange(normalizeDisplayDate(target?.value || ''));
//         }}
//         placeholderText={placeholder}
//         dateFormat="dd/MM/yyyy"
//         showMonthDropdown
//         showYearDropdown
//         dropdownMode="select"
//         yearDropdownItemNumber={15}
//         scrollableYearDropdown
//         autoComplete="off"
//         required={required}
//         id={id}
//         name={name}
//         minDate={adjustMinDate()}
//         maxDate={maxDate || undefined}
//         className={`w-full border rounded-lg p-2 pl-9 focus:ring-blue-500 focus:border-blue-500 ${className}`.trim()}
//       />
//       <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
//     </div>
//   );
// };

// export default DateInput;





import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar } from 'lucide-react';
import { normalizeDisplayDate } from '../utils/pipDate';

interface DateInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  id?: string;
  name?: string;
  minDate?: Date | null | undefined;
  maxDate?: Date | null | undefined;
  disabled?: boolean; 
}

const DateInput: React.FC<DateInputProps> = ({
  value,
  onChange,
  placeholder = 'dd/mm/yyyy',
  className = '',
  required = false,
  id,
  name,
  minDate,
  maxDate,
  disabled = false,
}) => {
  // Parse the display date to Date object, handling timezone correctly
  const parseDateCorrectly = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    
    const parts = dateStr.split('/');
    if (parts.length !== 3) return null;
    
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    let year = parseInt(parts[2], 10);
    if (year < 100) year += 2000;
    
    // Create date in local timezone (not UTC)
    const localDate = new Date(year, month, day);
    return localDate;
  };

  const selectedDate = parseDateCorrectly(value);

  // Format date to dd/mm/yy in local timezone
  const formatToDisplay = (date: Date): string => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
return `${day}/${month}/${year}`;
  };

  const handleDateChange = (date: Date | null) => {
    if (date) {
      onChange(formatToDisplay(date));
    } else {
      onChange('');
    }
  };

  // Adjust minDate for timezone
  const adjustMinDate = (): Date | undefined => {
    if (!minDate) return undefined;
    // Create a new date without time component
    return new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
  };

  return (
    <div className="relative">
      <DatePicker
        selected={selectedDate}
        onChange={handleDateChange}
        onChangeRaw={(event) => {
          const target = event?.target as HTMLInputElement | null;
          if (target) onChange(target.value);
        }}
        onBlur={(event) => {
          const target = event.target as HTMLInputElement | null;
          onChange(normalizeDisplayDate(target?.value || ''));
        }}
        placeholderText={placeholder}
        dateFormat="dd/MM/yyyy"
        showMonthDropdown
        showYearDropdown
        dropdownMode="select"
        yearDropdownItemNumber={15}
        scrollableYearDropdown
        autoComplete="off"
        required={required}
        id={id}
        name={name}
        minDate={adjustMinDate()}
        maxDate={maxDate || undefined}
        className={`w-full border rounded-lg p-2 pl-9 focus:ring-blue-500 focus:border-blue-500 ${className}`.trim()}
         disabled={disabled}
        readOnly={disabled}
      />
      <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
    </div>
  );
};

export default DateInput;

