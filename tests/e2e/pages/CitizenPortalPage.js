export class CitizenPortalPage {
  constructor(page) {
    this.page = page;
    this.complaintList = page.locator('div.bg-white.rounded-xl.p-6');
  }

  async goto() {
    await this.page.goto('/citizen');
  }

  async getComplaintByTitle(title) {
    return this.page.locator(`text=${title}`);
  }

  async getStatusByTitle(title) {
    const complaint = this.page.locator('div.bg-white.rounded-xl.p-6', { hasText: title });
    return complaint.locator('span').first().innerText();
  }
}
