const { CronJob } = require('cron');
const { Reminder, Application, User, Company } = require('../models');
const sendEmail = require('../Services/brevo.services.js');
const reminderEmail = require('../view/reminder.js');

const job = new CronJob(
    '0 10 * * *',
    async function () {
        const reminder = await Reminder.findAll({
            attributes:['id','reminder_date','applicationId',''],
            where:{
                isSend:0
            },
            raw: true
        });

        for(let i = 0; i < reminder.length; i++){
                const date = new Date(reminder[i].reminder_date);
                const today = new Date();
                if(today.toLocaleDateString('en-GB') === date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric'})){
                    const data = await Application.findOne({
                        where:{
                            id:reminder[i].applicationId
                        },
                        include:[{ model:Company}, {model:User}],
                        raw:true
                    });
                    const htmlCode = reminderEmail(data);
                    await sendEmail({ to:data['user.email'], subject:"Wake Up Interview is today , Hurry !", html:htmlCode });
                    await Reminder.update({isSend:1},{
                        where:{
                            id:reminder[i].id
                        }
                    });
                }
        }
        return true
    },
    null,
    true,
    'Asia/Kolkata'
);  

module.exports = job;