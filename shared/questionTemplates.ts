/**
 * Industry-specific question templates for interviews
 * Based on B2B vs B2C interview styles
 */

export interface QuestionTemplate {
  id: string;
  text: string;
  order: number;
}

export interface IndustryTemplate {
  id: string;
  name: string;
  businessType: 'b2b' | 'b2c';
  questions: QuestionTemplate[];
  followUpTriggers: string[];
}

export const industryTemplates: IndustryTemplate[] = [
  {
    id: 'saas-software',
    name: 'SaaS/Software',
    businessType: 'b2b',
    questions: [
      { id: '1', text: "What's your role and what does your company do?", order: 1 },
      { id: '2', text: 'What challenges were you facing before using [Product]?', order: 2 },
      { id: '3', text: 'What made you decide to try [Product]?', order: 3 },
      { id: '4', text: 'What was the implementation process like?', order: 4 },
      { id: '5', text: 'What specific results have you seen? (metrics, ROI, time saved)', order: 5 },
      { id: '6', text: 'How has this impacted your team/business overall?', order: 6 },
    ],
    followUpTriggers: [
      'ROI mentioned → Can you quantify that impact?',
      'Team mentioned → How did your team react to the change?',
      'Process mentioned → Walk me through how that works now',
    ],
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    businessType: 'b2c',
    questions: [
      { id: '1', text: 'Tell me about yourself and what you were looking for', order: 1 },
      { id: '2', text: 'What problem were you trying to solve?', order: 2 },
      { id: '3', text: 'How did you discover [Product]?', order: 3 },
      { id: '4', text: 'What was your experience using it for the first time?', order: 4 },
      { id: '5', text: 'How has [Product] changed things for you?', order: 5 },
      { id: '6', text: 'Would you recommend this to others? Why?', order: 6 },
    ],
    followUpTriggers: [
      'Emotion mentioned → How did that make you feel?',
      'Comparison mentioned → What were you using before?',
      'Results mentioned → Can you give me a specific example?',
    ],
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    businessType: 'b2b',
    questions: [
      { id: '1', text: 'What\'s your role in the healthcare organization?', order: 1 },
      { id: '2', text: 'What operational challenges led you to seek a solution?', order: 2 },
      { id: '3', text: 'How did you evaluate [Product] for your needs?', order: 3 },
      { id: '4', text: 'What was the adoption process like with your staff?', order: 4 },
      { id: '5', text: 'What measurable improvements have you seen? (patient outcomes, efficiency, costs)', order: 5 },
      { id: '6', text: 'How has this impacted patient care?', order: 6 },
    ],
    followUpTriggers: [
      'Compliance mentioned → How did you handle regulatory requirements?',
      'Staff mentioned → What was the training process like?',
      'Outcomes mentioned → Can you share specific patient impact?',
    ],
  },
  {
    id: 'professional-services',
    name: 'Professional Services',
    businessType: 'b2b',
    questions: [
      { id: '1', text: 'What services does your firm provide?', order: 1 },
      { id: '2', text: 'What bottlenecks were affecting your client delivery?', order: 2 },
      { id: '3', text: 'Why did you choose [Product] over alternatives?', order: 3 },
      { id: '4', text: 'How did you integrate this into your workflow?', order: 4 },
      { id: '5', text: 'What efficiency gains have you measured?', order: 5 },
      { id: '6', text: 'How has this affected your client relationships?', order: 6 },
    ],
    followUpTriggers: [
      'Clients mentioned → What feedback have you received?',
      'Efficiency mentioned → How much time are you saving?',
      'Revenue mentioned → How has this impacted profitability?',
    ],
  },
  {
    id: 'consumer-products',
    name: 'Consumer Products',
    businessType: 'b2c',
    questions: [
      { id: '1', text: 'What\'s your lifestyle/situation?', order: 1 },
      { id: '2', text: 'What were you struggling with?', order: 2 },
      { id: '3', text: 'How did you find out about [Product]?', order: 3 },
      { id: '4', text: 'What was your first impression when you tried it?', order: 4 },
      { id: '5', text: 'How has this fit into your daily routine?', order: 5 },
      { id: '6', text: 'What would you tell someone considering this?', order: 6 },
    ],
    followUpTriggers: [
      'Daily use mentioned → Walk me through a typical day',
      'Before/after mentioned → What\'s different now?',
      'Recommendation mentioned → Who would benefit most?',
    ],
  },
  {
    id: 'education',
    name: 'Education',
    businessType: 'b2b',
    questions: [
      { id: '1', text: 'What\'s your role in the educational institution?', order: 1 },
      { id: '2', text: 'What learning challenges were you facing?', order: 2 },
      { id: '3', text: 'How did you evaluate [Product] for your students/faculty?', order: 3 },
      { id: '4', text: 'What was the rollout process like?', order: 4 },
      { id: '5', text: 'What learning outcomes have improved?', order: 5 },
      { id: '6', text: 'How has this changed the teaching/learning experience?', order: 6 },
    ],
    followUpTriggers: [
      'Students mentioned → What feedback have students given?',
      'Outcomes mentioned → Can you share specific improvements?',
      'Faculty mentioned → How did teachers adapt?',
    ],
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    businessType: 'b2b',
    questions: [
      { id: '1', text: 'What does your manufacturing operation produce?', order: 1 },
      { id: '2', text: 'What production challenges led you to seek a solution?', order: 2 },
      { id: '3', text: 'How did you evaluate [Product] for your facility?', order: 3 },
      { id: '4', text: 'What was the implementation on the factory floor like?', order: 4 },
      { id: '5', text: 'What operational improvements have you measured? (throughput, quality, downtime)', order: 5 },
      { id: '6', text: 'How has this impacted your bottom line?', order: 6 },
    ],
    followUpTriggers: [
      'Efficiency mentioned → What\'s the percentage improvement?',
      'Quality mentioned → How has defect rate changed?',
      'ROI mentioned → What\'s the payback period?',
    ],
  },
];

export function getTemplateByIndustry(industryId: string): IndustryTemplate | undefined {
  return industryTemplates.find(t => t.id === industryId);
}

export function getTemplatesByBusinessType(businessType: 'b2b' | 'b2c'): IndustryTemplate[] {
  return industryTemplates.filter(t => t.businessType === businessType);
}

