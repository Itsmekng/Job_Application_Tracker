
window.addEventListener('load', () => {
    table = new DataTable('#example', {
        ajax: {
            url: `http://localhost:3000/api/v1/application/getApplicationData`,
            type: 'GET',

            data:function(d){
                d.from = document.getElementById('from').value,
                d.to = document.getElementById('to').value
            },

            beforeSend: function (xhr) {
                const token = localStorage.getItem('token');
                xhr.setRequestHeader('authToken', token);
            }
        },
        scrollX: true,
        responsive: true,
        processing: true,
        serverSide: true,
        searching: false,
        lengthMenu: [5, 10, 25, 50, 100, -1],
        stateSave: true,
        layout: {
            topStart: {
                pageLength: true,
                buttons: [
                    'copy',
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


if(localStorage.getItem('token') == ""){
    window.location.href = "./Authentication/signUp.html";
}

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
    const application_date = event.target.application_date.value;
    const status = event.target.status.value;
    const notes = event.target.notes.value;
    const document = event.target.document.value;
    const interview_date = event.target.interview_date.value;

    await axios.post("http://localhost:3000/api/v1/application/createJobApplication",{name, industry, size, contact_info, location, job_title, application_date, status, notes, document, interview_date},{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
        console.log(response);
    }).catch((err) => {
        console.log(err);
    })
}