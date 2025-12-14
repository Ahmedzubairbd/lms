/**
 * Script to seed/update roles in the database
 * Run with: node src/scripts/seedRoles.js
 */

require('dotenv').config();
const db = require('../models');

const roles = [
  { name: 'admin', description: 'System Administrator - Full access to all features' },
  { name: 'headteacher', description: 'Headteacher - School principal with administrative access' },
  { name: 'deputy_headteacher', description: 'Deputy Headteacher - Assists the headteacher' },
  { name: 'dos', description: 'Director of Studies - Manages academic affairs' },
  { name: 'bursar', description: 'Bursar - Manages school finances' },
  { name: 'class_teacher', description: 'Class Teacher - Teacher assigned to a specific class' },
  { name: 'teacher', description: 'Teacher - Regular teaching staff' },
  { name: 'student', description: 'Student - Enrolled student' },
  { name: 'parent', description: 'Parent - Parent or guardian of a student' },
];

async function seedRoles() {
  try {
    console.log('Connecting to database...');
    await db.sequelize.authenticate();
    console.log('Connected successfully.\n');

    console.log('Seeding roles...');
    
    for (const roleData of roles) {
      const [role, created] = await db.Role.findOrCreate({
        where: { name: roleData.name },
        defaults: roleData,
      });

      if (created) {
        console.log(`  ✓ Created role: ${roleData.name}`);
      } else {
        // Update description if role exists
        await role.update({ description: roleData.description });
        console.log(`  • Updated role: ${roleData.name}`);
      }
    }

    console.log('\n✅ Roles seeded successfully!');
    
    // Display all roles
    const allRoles = await db.Role.findAll({ order: [['id', 'ASC']] });
    console.log('\nCurrent roles in database:');
    console.log('─'.repeat(60));
    allRoles.forEach(r => {
      console.log(`  ${r.id}. ${r.name.padEnd(20)} - ${r.description || 'No description'}`);
    });
    console.log('─'.repeat(60));

    process.exit(0);
  } catch (error) {
    console.error('Error seeding roles:', error);
    process.exit(1);
  }
}

seedRoles();
