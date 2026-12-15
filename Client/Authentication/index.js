if(localStorage.getItem('token') != null){
    window.location.href = "../index.html";
}

async function handleSignIn(event){
    event.preventDefault();

    const email = event.target.email.value;
    const password = event.target.password.value;

    await axios.post("http://localhost:3000/api/v1/user/loginAccount",{email, password}).then((response) => {
        localStorage.setItem('token',response.data.data);
        alert(response.data.message);
        window.location.href = "../index.html"
    }).catch((err) => {
        if(err.response.data.message == "User not found"){
            alert(err.response.data.message);
            return true;
        };
        if(err.response.data.message == "User not authorized"){
            alert(err.response.data.message);
            return true;
        }
    });

    return true;
};

async function handleSignUp(event){
    event.preventDefault();

    const name = event.target.name.value;
    const email = event.target.email.value;
    const password = event.target.password.value;

    await axios.post("http://localhost:3000/api/v1/user/createAccount", {name, email, password}).then((response) => {
        localStorage.setItem('token',response.data.data);
        alert(response.data.message);
        window.location.href = "../index.html"
    }).catch((err) => {
        if(err.response.data.message == "User already exist"){
            alert(err.response.data.message);
            window.location.href = "./signIn.html"
            return true;
        };
    });

    return true
};