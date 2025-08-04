import { useRef, useEffect, useState } from "react";

export function MultiTasksTypes({
  availableOptions = [],
  option = [],
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef();

  const toggleOption = (value) => {
    const updated = option.includes(value)
      ? option.filter((item) => item !== value)
      : [...option, value];

    onChange?.(updated);
  };

  const removeTag = (value) => {
    const updated = option.filter((item) => item !== value);
    onChange?.(updated);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!menuRef.current?.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full max-w-md" ref={menuRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Task Types
      </label>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2 border border-gray-300 rounded shadow-sm text-left bg-white"
      >
        {option.length ? option.join(", ") : "Select task types..."}
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded shadow max-h-60 overflow-auto">
          {availableOptions.map((value) => (
            <label
              key={value}
              className="block px-4 py-2 hover:bg-gray-100 cursor-pointer"
            >
              <input
                type="checkbox"
                className="mr-2"
                checked={option.includes(value)}
                onChange={() => toggleOption(value)}
              />
              {value}
            </label>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-2">
        {option.map((tag) => (
          <span
            key={tag}
            className="flex items-center bg-blue-100 text-blue-800 text-sm px-2 py-1 rounded-full"
          >
            {tag}
            <button
              onClick={() => removeTag(tag)}
              className="ml-1 text-blue-500 hover:text-red-500"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
