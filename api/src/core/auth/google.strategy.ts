import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';

export interface GoogleAuthProfile {
  googleId: string;
  email: string;
  nome: string;
  avatarUrl?: string;
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly configService: ConfigService) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID') ?? '',
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET') ?? '',
      callbackURL:
        configService.get<string>('GOOGLE_CALLBACK_URL') ??
        'http://localhost:3000/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): void {
    void accessToken;
    void refreshToken;

    const emailData = profile.emails?.[0];
    const email = emailData?.value?.trim().toLowerCase();
    const isEmailVerified = emailData?.verified === true;

    if (!email || !isEmailVerified) {
      return done(
        new UnauthorizedException('Conta Google sem e-mail verificado'),
        false,
      );
    }

    const userProfile: GoogleAuthProfile = {
      googleId: profile.id,
      email,
      nome: profile.displayName ?? email.split('@')[0],
      avatarUrl: profile.photos?.[0]?.value,
    };

    done(null, userProfile);
  }
}
