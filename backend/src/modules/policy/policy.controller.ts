// src/modules/policy/policy.controller.ts
import { Controller, Get } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';

// Import file JSON
import * as policyData from '../../config/privacy-terms.json';

@Controller('policies')
export class PolicyController {

  @Public()
  @Get('privacy')
  getPrivacyPolicy() {
    return {
      success: true,
      data: policyData.policies.privacyPolicy,
      lastUpdated: policyData.lastUpdated,
      version: policyData.version
    };
  }

  @Public()
  @Get('terms')
  getTermsOfService() {
    return {
      success: true,
      data: policyData.policies.termsOfService,
      lastUpdated: policyData.lastUpdated,
      version: policyData.version
    };
  }

  @Public()
  @Get('all')
  getAllPolicies() {
    return {
      success: true,
      data: {
        appName: policyData.appName,
        version: policyData.version,
        lastUpdated: policyData.lastUpdated,
        policies: policyData.policies
      }
    };
  }
}