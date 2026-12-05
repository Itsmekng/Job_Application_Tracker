const Application = require("../models/application.model.js");
const Company = require("../models/company.model.js");
const sequelize = require('../DB/connection.js');
const uploadCloudnary = require('../Services/cloudnary.services.js');
const { User } = require("../models/user.model.js");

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
            interview_date 
        } = req.body;
        
        const company = await Company.create({
            name, industry, size, contact_info, location
            },{
                transaction: t
            }
        );
        
        const application = await Application.create({
            job_title, application_date, status, notes, document, interview_date, companyId:company.id, userId:req.userDetails.UserId
            },{
                transaction: t
            }
        );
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
        const { length, start , from , to } = req.query;
        let data;
        let recordsTotal;

        if(from || to){
            data = await Application.findAll({
                where:{
                    createdAt:{
                        [Op.gte]: `${from} 00:00:00`,
                        [Op.lte]: `${to} 23:59:59`
                    },
                    userId:req.userDetails.UserId
                },
                attributes:[ 'id','job_title','application_date','status','notes', 'document','interview_date','createdAt' ],
                limit:Number(length),
                offset:Number(start),
                order: [['createdAt', 'DESC']],
                include:{
                    model: Company,
                    attributes:['id','name','industry','contact_info','location']
                }
            });

            recordsTotal = await Application.count({
                where:{
                    userId:req.userDetails.UserId,
                    createdAt:{
                        [Op.gte]: `${from} 00:00:00`,
                        [Op.lte]: `${to} 23:59:59`
                    }
                }
            });
        }else{
            data = await Application.findAll({
                where:{userId:req.userDetails.UserId},
                attributes:[ 'id','job_title','application_date','status','notes', 'document','interview_date','createdAt' ],
                limit:Number(length),
                offset:Number(start),
                order: [['createdAt', 'DESC']],
                include:{
                    model: Company,
                    attributes:['id','name','industry','contact_info','location']
                },
                raw:true
            });

            recordsTotal = await Application.count({
                where:{
                    userId:req.userDetails.UserId,
                }
            });
        }
        const result = data.map( applicationData => [
            applicationData['company.name'],
            applicationData['company.industry'],
            applicationData['company.contact_info'],
            applicationData['company.location'],
            applicationData.job_title,
            new Date(applicationData.application_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }),
            applicationData.status,
            applicationData.notes,
            applicationData.document,
            new Date(applicationData.interview_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }),
            'action'
        ]);

        // `<button data-id="${expense.id}" onclick="deleteExpense(event)" class="btn btn-outline-danger">Delete</button>`
        
        return res.status(200).json({
            data:result,
            recordsTotal:recordsTotal,
            recordsFiltered:recordsTotal
        });
    }catch(err){
        next(err)
    }
}

module.exports = {
    createJobApplication, uploadDocument, getApplicationData
}