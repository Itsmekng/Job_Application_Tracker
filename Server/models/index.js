const { User } = require('./user.model.js');
const Company = require('./company.model.js');
const Application = require('./application.model.js');
const Reminder = require('./reminder.model.js');

User.hasMany(Application);
Application.belongsTo(User);

Company.hasOne(Application);
Application.belongsTo(Company);

Application.hasMany(Reminder);
Reminder.belongsTo(Application);

module.exports = {
    User,
    Company,
    Application,
    Reminder
}