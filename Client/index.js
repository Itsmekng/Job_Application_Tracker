
window.addEventListener('load', () => {
    if(localStorage.getItem('token') == null){
        window.location.href = "./Authentication/signUp.html";
    }

    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    document.getElementsByName('application_date')[0].max = formatDate(today);
    document.getElementsByName('interview_date')[0].min = formatDate(tomorrow);

    table = new DataTable('#example', {
        ajax: {
            url: `http://localhost:3000/api/v1/application/getApplicationData`,
            type: 'GET',

            data:function(d){
                d.from = document.getElementById('from').value,
                d.to = document.getElementById('to').value,
                d.filterstatus = document.getElementById('status').value,
                d.job_title = document.getElementById('job_title').value,
                d.status = "not_submitted",
                d.condition = "exclude"
            },

            beforeSend: function (xhr) {
                const token = localStorage.getItem('token');
                xhr.setRequestHeader('authToken', token);
            }
        },
        scrollX: true,
        ordering:false,
        responsive: true,
        processing: true,
        serverSide: true,
        searching: true,
        lengthMenu: [5, 10, 25, 50, 100],
        stateSave: true,
        layout: {
            topStart: {
                pageLength: true,
                buttons: [
                    'csv',
                    'excel',
                    'pdf',
                    'print'
                ]
            }
        },
        
        drawCallback: function () {
            const api = this.api();
            const pageInfo = api.page.info();
            if (
                pageInfo.page > pageInfo.pages - 1 &&
                pageInfo.pages > 0
            ) {
                api.page(pageInfo.pages - 1).draw('page');
            }
        }
    }); 
})

const applicationSubmit = document.getElementsByClassName('applicationSubmit')[0];
applicationSubmit.addEventListener('click', () => {
    const form = document.getElementsByClassName('ApplicationForm')[0];
    form.requestSubmit();
});

async function submitApplication(event){
    event.preventDefault();

    const name = event.target.name.value;
    const industry = event.target.industry.value;
    const size = event.target.size.value;
    const contact_info = event.target.contact_info.value;
    const location = event.target.location.value;
    const job_title = event.target.job_title.value;
    const status = event.target.status.value;
    let interview_date;
    let application_date;
    if(status == "selected"){
        interview_date = event.target.interview_date.value;
    }else if(status == "pending"){
        application_date = event.target.application_date.value;
        interview_date = null;
    }else if(status == "not_submitted"){
        interview_date = null;
        application_date = null;
    }
    const notes = event.target.notes.value;
    let documentDoc = event.target.document.value;
    const data_attribute = event.target.dataset.action;
    const applicationId = event.target.dataset.applicationId;

    if (event.target.document.files.length > 0) {
            const file = event.target.document.files[0];
            const formData = new FormData();
            formData.append("document", file);
            await axios.post("http://localhost:3000/api/v1/application/uploadDocument",formData,{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
                documentDoc = response.data.data.secure_url;
            }).catch((err) => {
                console.log(err);
            });
    };
    
    await axios.post("http://localhost:3000/api/v1/application/createJobApplication",{name, industry, size, contact_info, location, job_title, application_date, status, notes, document:documentDoc, interview_date, data_attribute, applicationId},{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
        
        displayApplication(response.data.data);

        if(!(interview_date == "")){
            axios.post("http://localhost:3000/api/v1/application/setReminder",{ applicationId:applicationId == "" ? response.data.data.application.id : applicationId   ,interview_date } , {headers: { authToken: localStorage.getItem('token') }});
        }

        const modalElement = document.getElementById('exampleModal');
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        modalInstance.hide();
    }).catch((err) => {
        console.log(err);
    });

    event.target.dataset.action = "createApplication";

}

function displayApplication(data){
    const tr = document.createElement('tr');
    console.log(data);
    tr.innerHTML = `<td role="cell">${data.company.name}</td>
                    <td role="cell">${data.company.industry}</td>
                    <td role="cell">${data.company.contact_info}</td>
                    <td role="cell">${data.company.location}</td>
                    <td role="cell">${data.application.job_title}</td>
                    <td role="cell">${new Date(data.application.application_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}</td>
                    <td role="cell">${data.application.status}</td>
                    <td role="cell">${data.application.notes}</td>
                    <td role="cell"><a href="${data.application.document}">Document</a></td>
                    <td role="cell">${new Date(data.application.interview_date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}</td>
                    <td role="cell">
                        <div data-applicationId="${data.application.id}" class="d-flex gap-3"><button class="btn btn-outline-danger editButton">Edit</button><button class="btn btn-outline-light deleteButton">Delete</button></div>
                    </td>
                    `
    tr.classList.add('row');
    table.row.add(tr).draw(false);
    return true;
}

const status = document.getElementsByName('status')[0];

status.addEventListener('change', (event) => {
    const interviewDate = document.getElementsByName('interview_date')[0].closest('.col-md-6');
    const documentField = document.getElementsByName('document')[0].closest('.col-md-6');
    const applicationInput = document.getElementsByName('application_date')[0];
    const applicationDate = applicationInput.closest('.col-md-6');

    const value = event.target.value;

    const hideApplicationDate = value === 'not_submitted';

    applicationDate.classList.toggle('d-none', hideApplicationDate);
    applicationInput.required = !hideApplicationDate;

    documentField.classList.remove('d-none');
    interviewDate.classList.toggle('d-none', value !== 'selected');

    return true;
});

document.addEventListener('click', (event) => {
    const editButton = event.target.closest('.editButton');
    if (editButton) {
        const applicationId = editButton.closest('[data-applicationId]').dataset.applicationid;
        axios.post("http://localhost:3000/api/v1/application/getSingleApplication",{applicationId},{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
            openEditModal(response.data.data);
        }).catch((err) => {
            console.log(err);
        })
        return;
    }

    const deleteButton = event.target.closest('.deleteButton');
    if (deleteButton) {
        const applicationId = deleteButton.closest('[data-applicationId]').dataset.applicationid;
        axios.post("http://localhost:3000/api/v1/application/deleteApplication",{applicationId},{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
            table.row(event.target.closest('tr')).remove().draw(false);
        }).catch((err) => {
            console.log(err);
        })
        return;
    }
});

function openEditModal(data){
    const form = document.getElementsByClassName('ApplicationForm')[0];
    
    form.elements['name'].value = data['company.name'];
    form.elements['industry'].value = data['company.industry'];
    form.elements['size'].value = data['company.size'];
    form.elements['contact_info'].value = data['company.contact_info'];
    form.elements['location'].value = data['company.location'];
    form.elements['job_title'].value = data.job_title;
    form.elements['application_date'].value = data.application_date ? data.application_date.split('T')[0] : '';
    form.elements['status'].value = data.status;
    form.elements['notes'].value = data.notes;
    form.elements['interview_date'].value = data.interview_date ? data.interview_date.split('T')[0] : '';
    form.dataset.action = "editApplication"
    form.dataset.applicationId = data.id;
    const myModal = new bootstrap.Modal(document.getElementById('exampleModal'));
    myModal.show();
};

function dateFilter(){
    table.ajax.reload();
    return true
};

const myModal = document.getElementById('exampleModal');

myModal.addEventListener('hidden.bs.modal', function () {
    const form = document.getElementsByClassName('ApplicationForm')[0];
    form.dataset.action = "createApplication";
    form.dataset.applicationId = "";
    form.reset();
});

const switch_To_Visual = document.getElementsByClassName('switch_To_Visual')[0];
switch_To_Visual.addEventListener('click', () => {
    document.querySelectorAll('.Dashboard, .Charts').forEach(element => {
        element.classList.toggle('d-none');
        element.classList.toggle('d-block');
    });
});

async function loadApplicationChart() {
    try {
        await axios.get("http://localhost:3000/api/v1/application/getChartData",{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
            const status = ['pending','not_submitted','selected'];
            const count = [0,0,0];
            for (const [key, value] of Object.entries(response.data.data)) {
                count[status.indexOf(value.status)] = value.count;
            }
            const ctx = document.getElementById('applicationChart').getContext('2d');

            const data = {
                labels: status,
                datasets: [{
                    label: 'Total Application',
                    data: count,
                    backgroundColor: [
                    'rgb(255, 99, 132)',
                    'rgb(54, 162, 235)',
                    'rgb(255, 205, 86)'
                    ],
                    hoverOffset: 4
                }]
            };

            new Chart(ctx, {
                type: 'doughnut',
                data: data,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 25,
                                font: {
                                    size: 15,
                                    weight: 'bold'
                                },
                                boxWidth: 15,
                                boxHeight: 15
                            }
                        }
                    }
                }
            });
        }).catch((err) => {
            console.log(err);
        })

    } catch (error) {
        console.error(error);
    }
}

async function loadApplicationChart2(){

    await axios.get("http://localhost:3000/api/v1/application/getChartData2",{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
        const data = {
            labels: response.data.data.applicationArray,
            datasets: [{
                label: 'Applications',
                data: response.data.data.countArray,
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.3
            }]
        };

        new Chart(document.getElementById('applicationChart2'), {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }).catch((err) => {
        console.log(err);
    })
}
loadApplicationChart();
loadApplicationChart2();

function Logout(){
    sessionStorage.clear();
    localStorage.clear();
}