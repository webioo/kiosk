export class OfficerPortalPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.getByPlaceholder('Enter username');
    this.passwordInput = page.getByPlaceholder('Enter password');
    this.loginButton = page.getByRole('button', { name: 'Login • लॉगिन करें' });
    this.remarkInput = page.getByPlaceholder('Enter your remark here...');
    this.startWorkButton = page.getByRole('button', { name: 'Start Work' });
    this.resolveButton = page.getByRole('button', { name: 'Mark Resolved' });
  }

  async goto() {
    await this.page.goto('/officer');
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async startWork(complaintTitle, remark) {
    const complaint = this.page.locator('div.bg-white', { hasText: complaintTitle });
    await complaint.getByPlaceholder('Enter your remark here...').fill(remark);
    
    this.page.once('dialog', dialog => dialog.accept());
    await complaint.getByRole('button', { name: 'Start Work' }).click();
  }

  async resolveComplaint(complaintTitle, remark) {
    const complaint = this.page.locator('div.bg-white', { hasText: complaintTitle });
    await complaint.getByPlaceholder('Enter your remark here...').fill(remark);
    
    this.page.once('dialog', dialog => dialog.accept());
    await complaint.getByRole('button', { name: 'Mark Resolved' }).click();
  }
}
