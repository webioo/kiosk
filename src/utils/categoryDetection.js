// AI-powered category detection using Google Gemini API
export const detectCategory = async (issueText, location = 'Unknown') => {
  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!API_KEY) {
    console.error('Gemini API key is missing');
    return {
      category: 'municipal',
      priority: 'medium',
      dept: 'Municipal Dept',
      confidence: 'fallback'
    };
  }

  const prompt = `You are a municipal complaint classifier for a rural area.
The complaint text may be in English, Hindi, or Hinglish (Hindi in English script).
Choose EXACTLY ONE department from the following list based on the complaint:
- Water: Issues with supply, leakage, dirty water, or broken pipes.
- Electricity: Power cuts, transformer issues, sparks, or broken wires.
- Health: Medical emergencies, hospital issues, or disease outbreaks.
- Roads: Potholes, broken roads, or traffic issues.
- Sanitation: Garbage collection, drainage blockage, or cleaning.
- Education: School building issues, teacher absence, or student mid-day meal issues.
- Municipal: Anything else like property tax, birth certificates, or general admin.

Assign a priority: low, medium, high, or critical.

Complaint: ${issueText}
Location: ${location}

Example Input: "हमारे यहाँ बिजली के तार टूट गए हैं" (Hinglish/Hindi for broken wires)
Example Output: {"department": "Electricity", "priority": "high"}

Return ONLY valid JSON:
{
  "department": "Water" | "Electricity" | "Health" | "Roads" | "Sanitation" | "Education" | "Municipal",
  "priority": "low" | "medium" | "high" | "critical"
}`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          response_mime_type: "application/json",
        }
      })
    });

    if (!response.ok) throw new Error('Gemini API call failed');
    
    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    const result = JSON.parse(resultText);

    // Map Gemini departments to internal categories with case-insensitivity and aliases
    const normalizedDept = result.department ? result.department.toLowerCase() : 'municipal';
    
    const deptMap = {
      'water': { cat: 'water', dept: 'Water Supply Dept' },
      'electricity': { cat: 'electricity', dept: 'Electricity Dept' },
      'health': { cat: 'medical', dept: 'Health Dept' },
      'medical': { cat: 'medical', dept: 'Health Dept' },
      'roads': { cat: 'road', dept: 'Road Maintenance Dept' },
      'road': { cat: 'road', dept: 'Road Maintenance Dept' },
      'sanitation': { cat: 'sanitation', dept: 'Sanitation Dept' },
      'garbage': { cat: 'sanitation', dept: 'Sanitation Dept' },
      'waste': { cat: 'sanitation', dept: 'Sanitation Dept' },
      'education': { cat: 'education', dept: 'Education Dept' },
      'school': { cat: 'education', dept: 'Education Dept' },
      'municipal': { cat: 'municipal', dept: 'Municipal Dept' },
      'administration': { cat: 'municipal', dept: 'Municipal Dept' }
    };

    const mapping = deptMap[normalizedDept] || deptMap['municipal'];

    return {
      category: mapping.cat,
      priority: (result.priority || 'medium').toLowerCase(),
      dept: mapping.dept,
      confidence: 'high'
    };
  } catch (error) {
    console.error('Error in Gemini detection:', error);
    return {
      category: 'municipal',
      priority: 'medium',
      dept: 'Municipal Dept',
      confidence: 'fallback'
    };
  }
};

// Get department icon
export const getDepartmentIcon = (category) => {
  const icons = {
    electricity: '⚡',
    water: '💧',
    medical: '🚑',
    infrastructure: '🏗',
    garbage: '🗑',
    road: '🛣',
    safety: '👮',
    education: '🎓',
    municipal: '🏛',
    sanitation: '🧹'
  };
  return icons[category] || '📋';
};

// Get priority color
export const getPriorityColor = (priority) => {
  const colors = {
    critical: 'bg-red-600',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500'
  };
  return colors[priority] || 'bg-gray-500';
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-500',
    'in-progress': 'bg-blue-500',
    resolved: 'bg-green-600'
  };
  return colors[status] || 'bg-gray-500';
};
