import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface DateTimePickerProps {
  selectedDate: Date | null;
  onChange: (date: Date | null) => void;
  label?: string;
  minDate?: Date;
  maxDate?: Date;
  showTimeSelect?: boolean;
  rootPortal?:boolean
}

const CustomDateTimePicker: React.FC<DateTimePickerProps> = ({
  selectedDate,
  onChange,
  label = "Select Date & Time",
  minDate,
  maxDate,
  showTimeSelect = true,
  rootPortal
}) => {
  return (
    <div >
      <DatePicker
      
        selected={selectedDate}
        onChange={onChange}
        placeholderText={label}
        showTimeSelect={showTimeSelect}
        dateFormat="yyyy-MM-dd h:mm aa"
        minDate={minDate}
        maxDate={maxDate}
        timeIntervals={15}
        className="custom-datepicker"
        portalId={rootPortal?"root-portal":''}
        
      />
    </div>
  );
};

 

export default CustomDateTimePicker;
