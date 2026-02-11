import Anthropic from '@anthropic-ai/sdk';
import db from '../database/db.js';

class AIClient {
  constructor() {
    this.client = null;
    this.apiKey = process.env.ANTHROPIC_API_KEY;
    
    // Database schema for context
    this.schema = {
      hr_employee: 'id, name, work_email, department_id, job_id, parent_id, avatar_128, work_location_id, active',
      hr_department: 'id, name, complete_name, parent_id, manager_id, total_employee',
      hr_job: 'id, name, department_id, no_of_employee, no_of_recruitment, state',
      account_analytic_line: 'id, name, date, unit_amount (hours), amount, employee_id, project_id, task_id',
      project_project: 'id, name, partner_id (client), user_id (PM), stage_id, task_count, open_task_count, analytic_account_balance',
      project_task: 'id, name, project_id, stage_id, priority, state, date_deadline, planned_hours, effective_hours, progress',
      crm_lead: 'id, name, partner_id, stage_id, user_id (sales), expected_revenue, probability, priority, type, date_deadline',
      crm_stage: 'id, name, sequence, probability',
      hr_employee_skill: 'id, employee_id, skill_id, skill_type_id, level_progress (0-100)',
      hr_skill: 'id, name, skill_type_id',
      res_partner: 'id, name, email, is_company, parent_id, country_id, city, active',
      sale_order: 'id, name, partner_id, user_id, amount_total, state, date_order',
      planning_slot: 'id, employee_id, role_id, start_datetime, end_datetime'
    };
  }

  initialize(apiKey) {
    if (apiKey) {
      this.apiKey = apiKey;
      this.client = new Anthropic({ apiKey });
      return true;
    }
    return false;
  }

  async query(userQuestion, model = 'claude-3-haiku-20240307') {
    if (!this.client) {
      if (!this.initialize(process.env.ANTHROPIC_API_KEY)) {
        throw new Error('AI client not initialized. Please provide API key.');
      }
    }

    const systemPrompt = `You are a helpful assistant that queries an Odoo ERP SQLite database.

DATABASE SCHEMA:
${Object.entries(this.schema).map(([table, fields]) => `- ${table}: ${fields}`).join('\n')}

SAMPLE DATA:
- Employees: 130 total, across departments like Engineering (EU, NA), Sales, Marketing
- Projects: 50 active projects with clients like "2nd Swing", "Gopher Sport", "Life Fitness"
- Timesheets: 700K+ entries with hours logged by employees on projects
- CRM: 4K+ leads in pipeline stages (New → Qualified → Proposition → Negotiation → Won)
- Skills: 450+ skills tracked with proficiency levels (Beginner 20% → Expert 100%)

INSTRUCTIONS:
1. Convert the user's natural language question to a SQL query
2. Execute would return relevant data
3. Provide the SQL and a natural language answer
4. If asking for charts/visualizations, suggest the appropriate chart type
5. Keep responses concise but informative

Available Claude models: claude-3-haiku-20240307 (fast), claude-3-sonnet-20240229 (balanced), claude-3-opus-20240229 (powerful)`;

    try {
      const response = await this.client.messages.create({
        model: model,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userQuestion }
        ]
      });

      const aiResponse = response.content[0].text;

      // Try to extract SQL from response
      const sqlMatch = aiResponse.match(/```sql\n([\s\S]*?)```/) || 
                       aiResponse.match(/```\n([\s\S]*?)```/);
      
      let sql = null;
      let data = null;
      
      if (sqlMatch) {
        sql = sqlMatch[1].trim();
        // Execute the SQL query
        try {
          const stmt = db.get().prepare(sql);
          data = stmt.all();
        } catch (sqlError) {
          console.warn('SQL execution failed:', sqlError.message);
        }
      }

      return {
        question: userQuestion,
        model: model,
        sql: sql,
        data: data,
        explanation: aiResponse,
        rowCount: data ? data.length : 0
      };
    } catch (error) {
      throw new Error(`AI query failed: ${error.message}`);
    }
  }

  async suggestQueries(context = 'general') {
    const suggestions = {
      general: [
        'Show me all active employees in the Engineering department',
        'What is the total hours logged by each employee this month?',
        'Which projects have the most overdue tasks?',
        'List employees with Python and React skills',
        'What is the current sales pipeline value?'
      ],
      employees: [
        'Who are the managers in the Engineering department?',
        'Show employees by work location (PL, BY, US, etc.)',
        'Which employees are on flexible work arrangements?',
        'List employees with their direct reports'
      ],
      timesheets: [
        'Show hours logged by project this week',
        'Which employees logged time on the Toro project?',
        'What is the billable vs non-billable ratio?',
        'Show time-off entries for July 2024'
      ],
      crm: [
        'List leads in Negotiation stage worth over $50K',
        'Which sales reps have the most open opportunities?',
        'Show conversion rates by lead source',
        'What is the average deal size by stage?'
      ],
      projects: [
        'Show all projects with budget status',
        'Which tasks are overdue by more than 7 days?',
        'List projects without recent timesheet entries',
        'Show task completion rates by project'
      ]
    };

    return suggestions[context] || suggestions.general;
  }
}

export default new AIClient();
