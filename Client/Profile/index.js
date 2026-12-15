window.addEventListener('load',() => {
    if(localStorage.getItem('token') == null){
        window.location.href = "./Authentication/signUp.html";
    }

    axios.get("http://localhost:3000/api/v1/user/getUserDetails",{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
        displayUserData(response.data.data);
    }).catch((err) => {
        console.log(err);
    })
});

function displayUserData(data){
    [
        'email',
        'name',
        'current_job_role',
        'experience_years',
        'skills',
        'preferred_locations',
        'linkedin_url',
        'portfolio_url',
        'resume_url'
    ].forEach(field => {
        document.getElementsByName(field)[0].value = data[field] || '';
    });

    if(data.avatar == null){
        data.avatar = "/Public/Img/man-avatar.png";
    }
    document.getElementsByClassName('Profile_Name')[0].innerHTML = data.name;
    document.getElementsByClassName('avatar-img')[0].src = data.avatar
}

const Edit = document.getElementsByClassName('Edit')[0];

Edit.addEventListener('click', () => {
    Edit.classList.remove('d-block');
    Edit.classList.add('d-none');

    const submitButton = document.getElementsByClassName('submitButton')[0];
    submitButton.classList.remove('d-none');
    submitButton.classList.add('d-block');

    document.querySelectorAll('input:not([name="email"])').forEach(input => input.disabled = false);
});

async function handleSubmit(event){
    event.preventDefault();

    current_job_role = event.target.current_job_role.value;
    email = event.target.email.value;
    experience_years = event.target.experience_years.value;
    linkedin_url = event.target.linkedin_url.value;
    name = event.target.name.value;
    portfolio_url = event.target.portfolio_url.value;
    preferred_locations = event.target.preferred_locations.value;
    resume_url = event.target.resume_url.value;
    skills = event.target.skills.value;
    
    
    axios.post("http://localhost:3000/api/v1/user/editUserDetails", { current_job_role ,email ,experience_years, linkedin_url ,name ,portfolio_url ,preferred_locations ,resume_url, skills } ,{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
        displayUserData(response.data.data);
    }).catch((err) => {
        console.log(err);
    })

    Edit.classList.remove('d-none');
    Edit.classList.add('d-block');

    const submitButton = document.getElementsByClassName('submitButton')[0];
    submitButton.classList.remove('d-block');
    submitButton.classList.add('d-none');

    document.querySelectorAll('input').forEach(input => input.disabled = true);
};

const avatar_img = document.getElementsByClassName('avatar-img')[0];
const avatarImg = document.getElementsByClassName('avatarImg')[0];
avatar_img.addEventListener('click' , () => {
    avatarImg.click();
    return true;
})

avatarImg.addEventListener('change', () => {
    const form = document.getElementsByClassName('avatarUploadForm')[0];
    form.requestSubmit();
});

function uploadAvatar(event){

    event.preventDefault();
    if (event.target.avatar.files.length > 0) {
            const file = event.target.avatar.files[0];
            const formData = new FormData();
            formData.append("document", file);
            axios.post("http://localhost:3000/api/v1/application/uploadDocument",formData,{headers: { authToken: localStorage.getItem('token') }}).then((response) => {
                const message = response.data.data.secure_url;
                document.getElementsByClassName('avatar-img')[0].src = message;
                axios.post('http://localhost:3000/api/v1/user/uploadAvatar', {message},{headers: { authToken: localStorage.getItem('token') }});
            }).catch((err) => {
                console.log(err);
            });
    };
    return true;
}
function Logout(){
    sessionStorage.clear();
    localStorage.clear();
}



