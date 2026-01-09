import { test, expect } from '@playwright/test';
import { KioskPage } from './pages/KioskPage';
import { CitizenPortalPage } from './pages/CitizenPortalPage';
import { OfficerPortalPage } from './pages/OfficerPortalPage';

test.describe('End-to-End Complaint Flow', () => {
  let kioskPage;
  let citizenPortalPage;
  let officerPortalPage;

  test.beforeEach(async ({ page }) => {
    kioskPage = new KioskPage(page);
    citizenPortalPage = new CitizenPortalPage(page);
    officerPortalPage = new OfficerPortalPage(page);
  });

  test('should submit, track, and resolve a complaint', async ({ page }) => {
    const complaintData = {
      name: 'Test User',
      issue: 'The street light is broken',
      address: 'Main Street, Block B'
    };

    // 1. Submit Complaint via Kiosk
    await kioskPage.mockVoiceAndCamera();
    await kioskPage.goto();
    await kioskPage.submitComplaint(complaintData.name, complaintData.issue, complaintData.address);

    // 2. Verify in Citizen Portal
    await citizenPortalPage.goto();
    const complaint = await citizenPortalPage.getComplaintByTitle(complaintData.issue);
    await expect(complaint).toBeVisible();
    
    let status = await citizenPortalPage.getStatusByTitle(complaintData.issue);
    expect(status.toLowerCase()).toContain('pending');

    // 3. Officer resolves the complaint
    await officerPortalPage.goto();
    await officerPortalPage.login('raj.patil', 'pass123');
    
    await officerPortalPage.startWork(complaintData.issue, 'Taking care of it');
    await expect(page.getByText('IN-PROGRESS', { exact: true })).toBeVisible();

    await officerPortalPage.resolveComplaint(complaintData.issue, 'Fixed the bulb');
    await expect(page.getByText('RESOLVED', { exact: true })).toBeVisible();

    // 4. Verify resolved status in Citizen Portal
    await citizenPortalPage.goto();
    status = await citizenPortalPage.getStatusByTitle(complaintData.issue);
    expect(status.toLowerCase()).toContain('resolved');
  });
});
