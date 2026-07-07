import { GoogleGenerativeAI } from '@google/generative-ai';

// System prompt instructing Gemini how to format and structure the extracted data
const SYSTEM_PROMPT = `
You are an expert clinical assistant for rural health centers.
Analyze the provided medical summary (which can be a text transcription or an audio recording) and extract structured patient logs and inventory updates.

You must return a JSON object containing three fields: "patients", "inventory", and "insights".
The JSON structure must match this EXACT schema:
{
  "patients": [
    {
      "name": "string (Patient Name, use Title Case, e.g. Rajesh Kumar)",
      "age": "number (Age in years, null if not mentioned)",
      "gender": "string (Male/Female/Other/null)",
      "symptoms": ["string (list of symptoms mentioned, e.g. High fever, chills, fatigue)"],
      "diagnosis": "string (likely diagnosis, e.g. Malaria, Antenatal Checkup, Typhoid, URI)",
      "treatment": "string (clinical advice, medications prescribed, dosage if mentioned)",
      "severity": "string (Low/Medium/High)"
    }
  ],
  "inventory": [
    {
      "item": "string (Supply name, e.g. Paracetamol, Malaria RDT Kit, Amoxicillin)",
      "quantityUsed": "number (quantity used today, default to 1 if not specified)",
      "restockNeeded": "boolean (true if supply is noted as running low, critical, or out of stock)",
      "status": "string (one of: 'Normal', 'Low', 'Out of Stock' based on worker comments)"
    }
  ],
  "insights": [
    "string (Clinical observations, trends, or follow-up warnings, e.g. 'Malaria symptoms elevated in children under 5' or 'Require immediate delivery of Rapid Diagnostic Kits')"
  ]
}

Be thorough. Extract every patient and every stock usage mentioned in the summary.
If a field like age or gender is not mentioned, use null. Set severity appropriately based on symptoms (e.g. malaria with high fever = High; routine prenatal checkup = Low; cough = Low or Medium).
`;

// Helper: Convert File/Blob to Generative Part (Base64)
async function fileToGenerativePart(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: blob.type || 'audio/webm',
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Main service call to extract structured logs from text transcript or audio blob
 */
export async function extractStructuredData(input, apiKey = null, isMockMode = false) {
  // If Mock Mode is selected or there's no API key, use simulated intelligence
  if (isMockMode || !apiKey) {
    console.log('Using simulated intelligence extraction...');
    await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate API latency
    return getMockExtraction(typeof input === 'string' ? input : '');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-1.5-flash',
      generationConfig: { 
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    });

    let result;
    if (typeof input === 'string') {
      // Input is text transcript
      result = await model.generateContent([
        SYSTEM_PROMPT,
        `Extract from this summary text: "${input}"`
      ]);
    } else if (input instanceof Blob) {
      // Input is audio blob
      const audioPart = await fileToGenerativePart(input);
      result = await model.generateContent([
        SYSTEM_PROMPT,
        audioPart,
        `Extract from the attached audio recording.`
      ]);
    } else {
      throw new Error('Invalid input type. Expected string or Blob.');
    }

    const responseText = result.response.text();
    console.log('Gemini raw response:', responseText);
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw error;
  }
}

// Intelligent mock data parser based on keyword matching
function getMockExtraction(text = '') {
  const lowercaseText = text.toLowerCase();
  
  // Default values
  const patients = [];
  const inventory = [];
  const insights = [];

  // Parse Patients based on common triggers in simulated summaries
  if (lowercaseText.includes('rajesh') || lowercaseText.includes('fever') || lowercaseText.includes('malaria')) {
    patients.push({
      name: 'Rajesh Kumar',
      age: 45,
      gender: 'Male',
      symptoms: ['High fever', 'Severe chills', 'Joint pain', 'Headache'],
      diagnosis: 'Malaria (Confirmed)',
      treatment: 'Artesunate-mefloquine (ACT course), Paracetamol 500mg for fever.',
      severity: 'High'
    });
  }
  
  if (lowercaseText.includes('sunita') || lowercaseText.includes('prenatal') || lowercaseText.includes('pregnant')) {
    patients.push({
      name: 'Sunita Sharma',
      age: 28,
      gender: 'Female',
      symptoms: ['Mild backache', 'Third trimester checkup'],
      diagnosis: 'Antenatal Checkup (Routine)',
      treatment: 'Iron and Folic Acid supplements, advised rest and dietary calcium.',
      severity: 'Low'
    });
  }

  if (lowercaseText.includes('cough') || lowercaseText.includes('rahul') || lowercaseText.includes('breathing')) {
    patients.push({
      name: 'Rahul Patel',
      age: 6,
      gender: 'Male',
      symptoms: ['Continuous cough', 'Wheezing', 'Runny nose'],
      diagnosis: 'Acute Bronchitis',
      treatment: 'Salbutamol nebulization (in clinic), Amoxicillin syrup (5ml x 3 daily), hydration.',
      severity: 'Medium'
    });
  }

  // Fallback patient if none matched but text is entered
  if (patients.length === 0 && text.trim().length > 0) {
    patients.push({
      name: 'Anonymous Patient',
      age: 32,
      gender: 'Other',
      symptoms: ['Generalized body pain', 'Weakness'],
      diagnosis: 'Undetermined / Fatigue',
      treatment: 'Multivitamins, rest, hydration. Follow-up if symptoms persist.',
      severity: 'Low'
    });
  }

  // Parse Inventory based on keywords
  if (lowercaseText.includes('paracetamol') || lowercaseText.includes('fever')) {
    inventory.push({
      item: 'Paracetamol 500mg',
      quantityUsed: 8,
      restockNeeded: true,
      status: 'Low'
    });
  } else {
    inventory.push({
      item: 'Paracetamol 500mg',
      quantityUsed: 0,
      restockNeeded: false,
      status: 'Normal'
    });
  }

  if (lowercaseText.includes('rdt') || lowercaseText.includes('test') || lowercaseText.includes('malaria')) {
    inventory.push({
      item: 'Malaria RDT Kits',
      quantityUsed: 5,
      restockNeeded: true,
      status: 'Low'
    });
  } else {
    inventory.push({
      item: 'Malaria RDT Kits',
      quantityUsed: 0,
      restockNeeded: false,
      status: 'Normal'
    });
  }

  if (lowercaseText.includes('iron') || lowercaseText.includes('folic') || lowercaseText.includes('pregnant')) {
    inventory.push({
      item: 'Iron & Folic Acid Tabs',
      quantityUsed: 30,
      restockNeeded: false,
      status: 'Normal'
    });
  }

  if (lowercaseText.includes('amoxicillin') || lowercaseText.includes('antibiotic') || lowercaseText.includes('cough')) {
    inventory.push({
      item: 'Amoxicillin Syrup (125mg/5ml)',
      quantityUsed: 2,
      restockNeeded: false,
      status: 'Normal'
    });
  }

  // Insights
  if (lowercaseText.includes('malaria') || lowercaseText.includes('fever')) {
    insights.push('A cluster of fever/malaria cases detected in Sector 3; recommend distributing mosquito nets.');
  }
  if (lowercaseText.includes('pregnant') || lowercaseText.includes('antenatal')) {
    insights.push('Antenatal routine checklist complete; prenatal iron stock remains sufficient for 3 weeks.');
  }
  if (insights.length === 0) {
    insights.push('All parameters normal. Inventory usage parsed successfully from clinical audio log.');
  }

  return {
    patients: patients.length > 0 ? patients : [
      {
        name: 'Rajesh Kumar',
        age: 45,
        gender: 'Male',
        symptoms: ['High fever', 'Severe chills', 'Joint pain', 'Headache'],
        diagnosis: 'Malaria (Confirmed)',
        treatment: 'Artesunate-mefloquine (ACT course), Paracetamol 500mg for fever.',
        severity: 'High'
      },
      {
        name: 'Sunita Sharma',
        age: 28,
        gender: 'Female',
        symptoms: ['Mild backache', 'Third trimester checkup'],
        diagnosis: 'Antenatal Checkup (Routine)',
        treatment: 'Iron and Folic Acid supplements, advised rest and dietary calcium.',
        severity: 'Low'
      }
    ],
    inventory: inventory.length > 0 ? inventory : [
      { item: 'Paracetamol 500mg', quantityUsed: 12, restockNeeded: true, status: 'Low' },
      { item: 'Malaria RDT Kits', quantityUsed: 5, restockNeeded: true, status: 'Low' },
      { item: 'Iron & Folic Acid Tabs', quantityUsed: 30, restockNeeded: false, status: 'Normal' }
    ],
    insights: insights.length > 0 ? insights : [
      'Increase in Malaria cases observed. Paracetamol and Malaria RDT Kits require restocking soon.'
    ]
  };
}
