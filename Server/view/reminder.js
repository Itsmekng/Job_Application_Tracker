const reminderEmail = (data) => {
    return template = ` <!DOCTYPE html>
                            <html lang="en">
                            <head>
                                <meta charset="UTF-8">
                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                <title>Interview Reminder</title>
                            </head>
                            <body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: Arial, Helvetica, sans-serif; color: #ffffff;">
                                <div style=" max-width: 600px; margin: 30px auto; padding: 20px; ">
                                    <div style="background-color: #151b2b; border: 1px solid #252d40; border-radius: 12px; overflow: hidden; ">
                                        <div style="background-color: #6366f1; padding: 25px; text-align: center; ">
                                            <h1 style="margin: 0; font-size: 24px; color: #ffffff; ">Interview Reminder</h1>
                                            <p style="margin: 8px 0 0; font-size: 14px; color: #eeeeff; ">Your interview is scheduled for today!</p>
                                        </div>
                                        <div style="padding: 30px 25px;">
                                            <h2 style="font-size: 20px; color: #ffffff; margin-top: 0; ">Hello Champ,</h2>
                                            <p style="font-size: 15px; line-height: 1.7; color: #cbd5e1;">This is a friendly reminder that you have an upcoming interview scheduled for today. Make sure you are prepared and arrive on time.</p>
                                            <div style="background-color: #0b0f19; border: 1px solid #303952; border-radius: 10px; padding: 20px; margin: 25px 0;">
                                                <p style="margin: 0 0 15px; color: #a5b4fc; font-size: 13px;">INTERVIEW DETAILS</p>
                                                <p style="margin: 10px 0; color: #cbd5e1; font-size: 14px;">
                                                    <strong style="color: #ffffff;">
                                                        Job Title:
                                                    </strong>
                                                    ${data.job_title}
                                                </p>
                                                <p style="margin: 10px 0; color: #cbd5e1; font-size: 14px;">
                                                    <strong style="color: #ffffff;">
                                                        Company Name:
                                                    </strong>
                                                    ${data['company.name']}
                                                </p>
                                                <p style="margin: 10px 0; color: #cbd5e1; font-size: 14px;">
                                                    <strong style="color: #ffffff;">
                                                        Interview Date:
                                                    </strong>
                                                    ${data.interview_date}
                                                </p>
                                                <p style="margin: 10px 0; color: #cbd5e1; font-size: 14px;">
                                                    <strong style="color: #ffffff;">
                                                        Contact Info:
                                                    </strong>
                                                    ${data['company.contact_info']}
                                                </p>
                                                <p style="margin: 10px 0 0; color: #cbd5e1; font-size: 14px;">
                                                    <strong style="color: #ffffff;">
                                                        Location:
                                                    </strong>
                                                    ${data['company.location']}
                                                </p>
                                            </div>
                                            <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">We wish you the very best for your interview! Stay confident, be prepared, and give it your best.</p>

                                            <p style="color: #ffffff; font-size: 14px; margin-bottom: 0;">
                                                Best Regards,
                                                <br>
                                                <strong>Job Application Tracker</strong>
                                            </p>
                                        </div>
                                        <div style="background-color: #0b0f19; padding: 18px; text-align: center; border-top: 1px solid #252d40;">
                                            <p style="color: #64748b; font-size: 12px; margin: 0;">This is an automated reminder from Job Application Tracker.</p>
                                            <p style="color: #64748b; font-size: 12px; margin: 8px 0 0;">Keep tracking. Keep growing.</p>
                                        </div>
                                    </div>
                                </div>
                            </body>
                            </html>`
}

module.exports = reminderEmail;