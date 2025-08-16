// Global state management
class AppState {
  constructor() {
    this.currentUser = this.getCurrentUser()
    this.init()
  }

  init() {
    this.updateNavigation()
    this.initializePageHandlers()
  }

  getCurrentUser() {
    const userData = localStorage.getItem("currentUser")
    return userData ? JSON.parse(userData) : null
  }

  setCurrentUser(user) {
    this.currentUser = user
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user))
    } else {
      localStorage.removeItem("currentUser")
    }
    this.updateNavigation()
  }

  updateNavigation() {
    const profileLink = document.getElementById("profile-link")
    if (profileLink) {
      profileLink.style.display = this.currentUser ? "block" : "none"
    }
  }

  initializePageHandlers() {
    const currentPage = window.location.pathname.split("/").pop() || "index.html"

    switch (currentPage) {
      case "index.html":
      case "":
        this.initHomePage()
        break
      case "services.html":
        this.initServicesPage()
        break
      case "auth.html":
        this.initAuthPage()
        break
      case "profile.html":
        this.initProfilePage()
        break
    }
  }

  initHomePage() {
    // Home page specific initialization
    console.log("Home page initialized")
  }

  initServicesPage() {
    const serviceFormSection = document.getElementById("service-form-section")
    const loginPrompt = document.getElementById("login-prompt")

    if (this.currentUser) {
      serviceFormSection.style.display = "block"
      loginPrompt.style.display = "none"
      this.initRepairForm()
    } else {
      serviceFormSection.style.display = "none"
      loginPrompt.style.display = "block"
    }
  }

  initRepairForm() {
    const form = document.getElementById("repair-form")
    const photoInput = document.getElementById("shoe-photo")
    const photoPreview = document.getElementById("photo-preview")

    if (photoInput) {
      photoInput.addEventListener("change", (e) => {
        const file = e.target.files[0]
        if (file) {
          const reader = new FileReader()
          reader.onload = (e) => {
            photoPreview.innerHTML = `<img src="${e.target.result}" alt="Shoe preview">`
          }
          reader.readAsDataURL(file)
        }
      })
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault()
        this.handleRepairFormSubmit(e)
      })
    }
  }

  handleRepairFormSubmit(e) {
    const formData = new FormData(e.target)
    const photoInput = document.getElementById("shoe-photo")
    const problemType = document.getElementById("problem-type").value
    const problemDescription = document.getElementById("problem-description").value
    const contactPhone = document.getElementById("contact-phone").value

    if (!photoInput.files[0]) {
      alert("Фото жүктеу қажет")
      return
    }

    // Convert image to base64 for storage
    const reader = new FileReader()
    reader.onload = (e) => {
      const order = {
        id: Date.now(),
        userId: this.currentUser.id,
        photo: e.target.result,
        problemType: problemType,
        problemDescription: problemDescription,
        contactPhone: contactPhone,
        date: new Date().toLocaleDateString("kk-KZ"),
        status: "Жаңа",
      }

      this.saveOrder(order)
      alert("Тапсырыс сәтті берілді!")
      e.target.reset()
      document.getElementById("photo-preview").innerHTML = ""
    }
    reader.readAsDataURL(photoInput.files[0])
  }

  saveOrder(order) {
    const orders = JSON.parse(localStorage.getItem("orders") || "[]")
    orders.push(order)
    localStorage.setItem("orders", JSON.stringify(orders))
  }

  initAuthPage() {
    // Check if user is already logged in
    if (this.currentUser) {
      window.location.href = "profile.html"
      return
    }

    this.initAuthTabs()
    this.initAuthForms()
  }

  initAuthTabs() {
    const tabBtns = document.querySelectorAll(".tab-btn")
    const tabContents = document.querySelectorAll(".tab-content")

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetTab = btn.getAttribute("data-tab")

        // Remove active class from all tabs and contents
        tabBtns.forEach((b) => b.classList.remove("active"))
        tabContents.forEach((c) => c.classList.remove("active"))

        // Add active class to clicked tab and corresponding content
        btn.classList.add("active")
        document.getElementById(`${targetTab}-tab`).classList.add("active")
      })
    })
  }

  initAuthForms() {
    const loginForm = document.getElementById("login-form")
    const registerForm = document.getElementById("register-form")

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault()
        this.handleLogin(e)
      })
    }

    if (registerForm) {
      registerForm.addEventListener("submit", (e) => {
        e.preventDefault()
        this.handleRegister(e)
      })
    }
  }

  handleLogin(e) {
    const email = document.getElementById("login-email").value
    const password = document.getElementById("login-password").value
    const messageDiv = document.getElementById("login-message")

    // Clear previous errors
    this.clearErrors("login")

    // Validate
    if (!this.validateEmail(email)) {
      this.showError("login-email-error", "Дұрыс email енгізіңіз")
      return
    }

    if (password.length < 6) {
      this.showError("login-password-error", "Құпия сөз кемінде 6 символ болуы керек")
      return
    }

    // Check credentials
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const user = users.find((u) => u.email === email && u.password === password)

    if (user) {
      this.setCurrentUser(user)
      this.showMessage(messageDiv, "Сәтті кірдіңіз!", "success")
      setTimeout(() => {
        window.location.href = "profile.html"
      }, 1000)
    } else {
      this.showMessage(messageDiv, "Email немесе құпия сөз қате", "error")
    }
  }

  handleRegister(e) {
    const name = document.getElementById("register-name").value
    const email = document.getElementById("register-email").value
    const password = document.getElementById("register-password").value
    const confirmPassword = document.getElementById("register-confirm-password").value
    const messageDiv = document.getElementById("register-message")

    // Clear previous errors
    this.clearErrors("register")

    // Validate
    let hasErrors = false

    if (name.length < 2) {
      this.showError("register-name-error", "Аты-жөні кемінде 2 символ болуы керек")
      hasErrors = true
    }

    if (!this.validateEmail(email)) {
      this.showError("register-email-error", "Дұрыс email енгізіңіз")
      hasErrors = true
    }

    if (password.length < 6) {
      this.showError("register-password-error", "Құпия сөз кемінде 6 символ болуы керек")
      hasErrors = true
    }

    if (password !== confirmPassword) {
      this.showError("register-confirm-password-error", "Құпия сөздер сәйкес келмейді")
      hasErrors = true
    }

    if (hasErrors) return

    // Check if user already exists
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    if (users.find((u) => u.email === email)) {
      this.showMessage(messageDiv, "Бұл email арқылы тіркелген пайдаланушы бар", "error")
      return
    }

    // Create new user
    const newUser = {
      id: Date.now(),
      name: name,
      email: email,
      password: password,
      registrationDate: new Date().toLocaleDateString("kk-KZ"),
    }

    users.push(newUser)
    localStorage.setItem("users", JSON.stringify(users))

    this.showMessage(messageDiv, "Сәтті тіркелдіңіз!", "success")

    // Auto login after registration
    setTimeout(() => {
      this.setCurrentUser(newUser)
      window.location.href = "profile.html"
    }, 1000)
  }

  initProfilePage() {
    // Check if user is logged in
    if (!this.currentUser) {
      window.location.href = "auth.html"
      return
    }

    this.loadProfileData()
    this.loadUserOrders()
    this.initLogout()
  }

  loadProfileData() {
    const userNameSpan = document.getElementById("user-name")
    const userEmailSpan = document.getElementById("user-email")

    if (userNameSpan) userNameSpan.textContent = this.currentUser.name
    if (userEmailSpan) userEmailSpan.textContent = this.currentUser.email
  }

  loadUserOrders() {
    const ordersContainer = document.getElementById("orders-container")
    const noOrdersDiv = document.getElementById("no-orders")

    if (!ordersContainer) return

    const allOrders = JSON.parse(localStorage.getItem("orders") || "[]")
    const userOrders = allOrders.filter((order) => order.userId === this.currentUser.id)

    if (userOrders.length === 0) {
      ordersContainer.innerHTML = ""
      noOrdersDiv.style.display = "block"
      return
    }

    noOrdersDiv.style.display = "none"
    ordersContainer.innerHTML = userOrders
      .map(
        (order) => `
            <div class="order-card">
                <div class="order-image">
                    <img src="${order.photo}" alt="Shoe photo">
                </div>
                <div class="order-details">
                    <h4>Мәселе: ${this.getProblemTypeText(order.problemType)}</h4>
                    <p><strong>Сипаттама:</strong> ${order.problemDescription}</p>
                    <p><strong>Телефон:</strong> ${order.contactPhone}</p>
                    <p><strong>Күйі:</strong> ${order.status}</p>
                    <div class="order-date">${order.date}</div>
                </div>
                <div class="order-actions">
                    <button class="delete-btn" onclick="app.deleteOrder(${order.id})">Жою</button>
                </div>
            </div>
        `,
      )
      .join("")
  }

  getProblemTypeText(type) {
    const types = {
      hole: "Тесік",
      "torn-sole": "Жыртылған табан",
      "water-leak": "Су өткен",
      "broken-heel": "Сынған өкше",
      "worn-out": "Тозған",
      other: "Басқа",
    }
    return types[type] || type
  }

  deleteOrder(orderId) {
    if (confirm("Тапсырысты жоюға сенімдісіз бе?")) {
      const orders = JSON.parse(localStorage.getItem("orders") || "[]")
      const updatedOrders = orders.filter((order) => order.id !== orderId)
      localStorage.setItem("orders", JSON.stringify(updatedOrders))
      this.loadUserOrders()
    }
  }

  initLogout() {
    const logoutBtn = document.getElementById("logout-btn")
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        if (confirm("Шығуға сенімдісіз бе?")) {
          this.setCurrentUser(null)
          window.location.href = "index.html"
        }
      })
    }
  }

  // Utility methods
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  showError(elementId, message) {
    const errorElement = document.getElementById(elementId)
    if (errorElement) {
      errorElement.textContent = message
    }
  }

  clearErrors(formType) {
    const errorElements = document.querySelectorAll(`#${formType}-form .error-message`)
    errorElements.forEach((element) => {
      element.textContent = ""
    })
  }

  showMessage(element, message, type) {
    if (element) {
      element.textContent = message
      element.className = `form-message ${type}`
    }
  }
}

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.app = new AppState()
})
