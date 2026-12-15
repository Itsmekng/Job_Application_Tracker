const Application = require("../models/application.model.js");
const Company = require("../models/company.model.js");
const sequelize = require('../DB/connection.js');
const uploadCloudnary = require('../Services/cloudnary.services.js');
const { User } = require("../models/user.model.js");
const { Op, Sequelize } = require("sequelize");
const Reminder = require("../models/reminder.model.js");

const createJobApplication = async (req ,res, next) => {
    const t = await sequelize.transaction();
    try{
        const { 
            name,
            industry,
            size,
            contact_info,
            location,
            job_title,
            application_date,
            status,
            notes,
            document,
            interview_date ,
            data_attribute,
            applicationId
        } = req.body;

        let company;
        let application;

        if(data_attribute == "createApplication") {
            company = await Company.create({
                name, industry, size, contact_info, location
                },{
                    transaction: t
                }
            );
    
            application = await Application.create({
                job_title,
                status,
                notes,
                document,
                ...(interview_date && { interview_date }),
                ...(application_date && { application_date }),
                companyId: company.id,
                userId: req.userDetails.UserId
            }, {
                transaction: t
            });
        }else{
            let companyData = await Application.findOne({
                attributes:['companyId'],
                where:{
                    id:Number(applicationId)
                },
                raw:true
            });

            application = await Application.update({
                job_title,
                status,
                notes,
                document,
                interview_date,
                application_date,
                userId: req.userDetails.UserId
            },{
                where:{
                    id:applicationId
                }
            },{transaction: t});

            company = await Company.update({
                name, industry, size, contact_info, location
            },{
                where:{
                    id:companyData.companyId
                }
            },{transaction: t})
        }
        
        await t.commit();
        res.success({company, application},"Job Application is created !",201);
    }catch(err){
        await t.rollback();
        next(err);
    }
};

const uploadDocument = async(req , res, next) => {
    try {

        if (!req.file) {
            throw new ApiError(400, "Please select a file");
        }

        const uploadImage = await uploadCloudnary(req.file.path);

        if (!uploadImage) {
            throw new ApiError(500, "Internal error");
        }

        res.success(uploadImage, "File uploaded!", 201);

    } catch (err) {
        next(err);
    }
};

const getApplicationData = async (req , res, next) => {
    try{
        const {
            length,
            start,
            from,
            to,
            condition,
            job_title,
            filterstatus
        } = req.query;

        const search = req.query['search[value]']?.trim();

        const whereCondition = {
            userId: req.userDetails.UserId
        };

        if (condition === "exclude") {
            whereCondition.status = {
                [Op.notIn]: ['not_submitted']
            };
        }else{
            whereCondition.status = 'not_submitted'
        }

        if (filterstatus) {
            whereCondition.status = {
                ...(whereCondition.status || {}),
                [Op.eq]: filterstatus
            };
        }

        if (from || to) {
            whereCondition.application_date = {};

            if (from) {
                whereCondition.application_date[Op.gte] = `${from} 00:00:00`;
            }

            if (to) {
                whereCondition.application_date[Op.lte] = `${to} 23:59:59`;
            }
        }

        if (job_title?.trim()) {
            whereCondition.job_title = {
                [Op.like]: `%${job_title.trim()}%`
            };
        }

        const companyInclude = {
            model: Company,
            attributes: ['id', 'name', 'industry', 'contact_info', 'location']
        };

        if (search) {
            companyInclude.where = {
                name: {
                    [Op.like]: `%${search}%`
                }
            };
        }

        const data = await Application.findAll({
            where: whereCondition,
            attributes: [
                'id',
                'job_title',
                'application_date',
                'status',
                'notes',
                'document',
                'interview_date',
                'createdAt'
            ],

            limit: Number(length),
            offset: Number(start),

            order: [['createdAt', 'DESC']],

            include: [companyInclude]
        });

        const recordsTotal = await Application.count({
            where: whereCondition
        });

        const recordsFiltered = await Application.count({
            where: whereCondition,
            include: search ? [{
                model: Company,
                where: {
                    name: {
                        [Op.like]: `%${search}%`
                    }
                },
                attributes: []
            }] : [],
            distinct: true,
            col: 'id'
        });

        const result = data.map( applicationData => [
            applicationData.company.dataValues.name,
            applicationData.company.dataValues.industry,
            applicationData.company.dataValues.contact_info,
            applicationData.company.dataValues.location,
            applicationData.job_title,
            applicationData.application_date == null ? "Null" : new Date(applicationData.application_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }),
            applicationData.status,
            applicationData.notes == "" ? "Null" : applicationData.notes,
            applicationData.document == "" ? "Null" : `<a href="${applicationData.document}">Document</a>`,
            applicationData.interview_date == null ? "Null" : new Date(applicationData.interview_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }),
            `<div data-applicationId="${applicationData.id}" class="d-flex gap-3"><button class="btn btn-outline-danger editButton">Edit</button><button class="btn btn-outline-light deleteButton">Delete</button></div>`
        ]);
        
        return res.status(200).json({
            data:result,
            recordsTotal:recordsTotal,
            recordsFiltered:recordsTotal
        });
    }catch(err){
        next(err)
    }
};

const deleteApplication = async (req , res , next) => {
    const { applicationId } = req.body;
    const t = await sequelize.transaction();

    try{
        const company = await Application.findOne({
            attributes:['companyId'],
            where:{
                id:applicationId
            }
        });

        await Application.destroy({
            where:{
                id:applicationId
            }
        },{transaction: t});
        
        await Company.destroy({
            where:{
                id:company.companyId
            }
        },{transaction: t});
        
        await t.commit();
        res.success("","Company Deleted",200);
    }catch(err){
        await t.rollback();
        next(err);
    }
};

const getSingleApplication = async (req , res , next) => {
    try{
        const {applicationId} = req.body;
        
        const data = await Application.findOne({
            attributes:['id','job_title','application_date','status','notes','interview_date'],
            where:{
                id:applicationId
            },
            include:{
                model:Company,
                attributes:['id','name','industry','size','contact_info','location']
            },
            raw:true
        });
        
        res.success(data,"data found",200);
    }catch(err){
        next(err);
    }
};

const getChartData = async (req , res , next) => {
    try{
        const chatData = await Application.findAll({
            attributes: [
                'status',
                [sequelize.fn('COUNT', sequelize.col('status')), 'count']
            ],
            group: ['status'],
            raw: true
        });

        res.success(chatData,"Data fetch",200);
    }catch(err){
        next(err);
    }
}

const getChartData2 = async (req , res , next) => {
    try{
        const data = await Application.findAll({
            attributes: [
                'application_date',
                [Sequelize.fn('COUNT', Sequelize.col('application_date')), 'count']
            ],
            where: {
                status: {
                    [Op.ne]: 'not_submitted'
                }
            },
            group: ['application_date'],
            raw: true
        });

        let applicationArray = [];
        let countArray = [];

        data.forEach(item => {
            applicationArray.push(
                new Date(item.application_date).toISOString().split('T')[0]
            );
            countArray.push(Number(item.count));
        });

        res.success({applicationArray ,countArray },"found data",200);
    }catch(err){
        next(err);
    }
}

const setReminder = async(req , res , next ) => {
    try{
        const { interview_date, applicationId } = req.body;

        const checkReminder = await Reminder.findOne({
            attributes:['id'],
            where:{
                applicationId
            }
        });
        
        if(checkReminder){
            await Reminder.update({
                reminder_date:interview_date,isSend:0,messageType:"Reminder"
            },{
                where:{
                    id:checkReminder.id
                }
            })
        }else{
            await Reminder.create({
                reminder_date:interview_date,isSend:0,messageType:"Reminder",applicationId
            })
        };
        
        res.end();
    }catch(err){
        next(err);
    }
}

module.exports = {
    createJobApplication, uploadDocument, getApplicationData, deleteApplication, getSingleApplication, getChartData, getChartData2, setReminder
}