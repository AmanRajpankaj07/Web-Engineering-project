const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: Convert image file to base64 for Gemini
const fileToBase64 = (filePath) => {
  const data = fs.readFileSync(filePath);
  return data.toString('base64');
};

// Helper: Analyze report with Gemini
const analyzeReportWithGemini = async (report, imagePaths = []) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a disaster management AI assistant. Analyze this disaster report and provide:
1. Fake report detection: Is this report likely fake or genuine?
2. Urgency score (0-100)
3. Recommended resources needed
4. Brief analysis reason

Report Details:
- Title: ${report.title}
- Type: ${report.disasterType}
- Severity: ${report.severity}
- Description: ${report.description}
- Location: ${JSON.stringify(report.location)}

Respond ONLY in this exact JSON format:
{
  "isFakeReport": false,
  "fakeConfidence": 15,
  "urgencyScore": 85,
  "analysisReason": "Brief reason here",
  "suggestedResources": ["resource1", "resource2", "resource3"]
}`;

    const parts = [{ text: prompt }];

    // Add images if available
    if (imagePaths.length > 0) {
      for (const imgPath of imagePaths.slice(0, 3)) {
        const fullPath = path.join(__dirname, '..', imgPath);
        if (fs.existsSync(fullPath)) {
          const base64Data = fileToBase64(fullPath);
          const ext = path.extname(imgPath).toLowerCase();
          const mimeType = ext === '.png' ? 'image/png' : ext === '.gif' ? 'image/gif' : 'image/jpeg';
          parts.push({ inlineData: { data: base64Data, mimeType } });
        }
      }
    }

    const result = await model.generateContent(parts);
    const text = result.response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid AI response format');
  } catch (error) {
    console.error('Gemini AI Error:', error);
    // Return default values if AI fails
    return {
      isFakeReport: false,
      fakeConfidence: 0,
      urgencyScore: 50,
      analysisReason: 'AI analysis unavailable at this time',
      suggestedResources: ['Emergency Response Team', 'First Aid Kit', 'Communication Equipment']
    };
  }
};

// @route   POST /api/ai/analyze/:reportId — Analyze a specific report
router.post('/analyze/:reportId', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    const imagePaths = report.images.map(img => img.url);
    const analysis = await analyzeReportWithGemini(report, imagePaths);

    // Save analysis to report
    report.aiAnalysis = { ...analysis, analyzedAt: new Date() };
    
    // Auto-update status if fake with high confidence
    if (analysis.isFakeReport && analysis.fakeConfidence > 80) {
      report.status = 'fake';
    }
    
    await report.save();

    res.json({
      success: true,
      message: 'AI analysis complete',
      analysis: report.aiAnalysis,
      reportId: report._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'AI analysis failed', error: error.message });
  }
});

// @route   POST /api/ai/analyze-text — Quick text analysis (no image)
router.post('/analyze-text', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const { title, description, disasterType, severity, location } = req.body;
    
    const mockReport = { title, description, disasterType, severity, location };
    const analysis = await analyzeReportWithGemini(mockReport, []);

    res.json({ success: true, analysis });
  } catch (error) {
    res.status(500).json({ success: false, message: 'AI analysis failed', error: error.message });
  }
});

// @route   POST /api/ai/suggest-resources — Get resource suggestions for disaster type
router.post('/suggest-resources', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const { disasterType, severity, affectedPeople, location } = req.body;
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are a disaster resource management AI. Suggest specific resources needed for:
Disaster Type: ${disasterType}
Severity: ${severity}
Estimated Affected People: ${affectedPeople || 'unknown'}
Location: ${location || 'unknown'}

Respond ONLY in JSON format:
{
  "immediate": ["resource1", "resource2"],
  "shortTerm": ["resource3", "resource4"],
  "longTerm": ["resource5", "resource6"],
  "estimatedTeams": 3,
  "priority": "high",
  "notes": "Brief operational note"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      res.json({ success: true, suggestions: JSON.parse(jsonMatch[0]) });
    } else {
      res.json({
        success: true,
        suggestions: {
          immediate: ['Search & Rescue Team', 'Medical First Aid', 'Emergency Communication'],
          shortTerm: ['Food & Water Supply', 'Temporary Shelter', 'Heavy Equipment'],
          longTerm: ['Reconstruction Team', 'Mental Health Support', 'Relief Fund Distribution'],
          estimatedTeams: 2,
          priority: severity,
          notes: 'Default resource suggestions - AI unavailable'
        }
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Resource suggestion failed', error: error.message });
  }
});

// @route   POST /api/ai/chat — General AI chat for DM/Agency
router.post('/chat', protect, authorize('agency', 'dm'), async (req, res) => {
  try {
    const { message, context } = req.body;
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemContext = `You are ResQNet AI, an expert disaster management assistant for India. 
You help disaster management officials and relief agencies with:
- Analyzing disaster reports and situations
- Recommending resources and response strategies
- Providing guidance on disaster response protocols
- Analyzing images for disaster verification
Current context: ${context || 'General disaster management queries'}
Keep responses concise and actionable.`;

    const result = await model.generateContent(`${systemContext}\n\nQuery: ${message}`);
    const response = result.response.text();

    res.json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, message: 'AI chat failed', error: error.message });
  }
});

module.exports = router;
