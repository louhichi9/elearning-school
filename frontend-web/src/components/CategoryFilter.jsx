const categories = ['All', 'Development', 'Data Science', 'Business']; // Add more

const CategoryFilter = ({ selectedCategory, onSelect }) => {
  return (
    <div className="flex space-x-4 mb-6">
      {categories.map(cat => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-4 py-2 rounded-full ${selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;