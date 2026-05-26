import {Component, inject, OnInit} from '@angular/core';
import {Store} from '@ngxs/store';
import {takeUntil, tap} from 'rxjs/operators';
import {BaseComponent} from '../../../components/base/base.component';
import {IonContent} from '@ionic/angular/standalone';
import {TranslateInputButtonComponent} from '../input/button/button.component';
import {LanguageSelectorsComponent} from '../language-selectors/language-selectors.component';
import {SpokenToSignedComponent} from '../spoken-to-signed/spoken-to-signed.component';
import {SignedToSpokenComponent} from '../signed-to-spoken/signed-to-spoken.component';
import {DropPoseFileComponent} from '../drop-pose-file/drop-pose-file.component';
import {addIcons} from 'ionicons';
import {cloudUpload, informationCircleOutline, language, videocam, alertCircle} from 'ionicons/icons';
import {IonButton, IonIcon} from '@ionic/angular/standalone';

@Component({
  selector: 'app-translate-desktop',
  templateUrl: './translate-desktop.component.html',
  styleUrls: ['./translate-desktop.component.scss'],
  imports: [
    IonContent,
    IonButton,
    IonIcon,
    TranslateInputButtonComponent,
    LanguageSelectorsComponent,
    SpokenToSignedComponent,
    SignedToSpokenComponent,
    DropPoseFileComponent,
  ],
})
export class TranslateDesktopComponent extends BaseComponent implements OnInit {
  private store = inject(Store);
  spokenToSigned$ = this.store.select<boolean>(state => state.translate.spokenToSigned);

  spokenToSigned: boolean;

  isSending = false;
  sendSuccess = false;
  sendError = false;
  errorMessage = '';

  // Video to Text translation
  videoUrl: string | null = null;
  videoFileName = '';
  translatedText = '';
  isTranslating = false;
  isDragging = false;

  constructor() {
    super();

    addIcons({language, videocam, cloudUpload, informationCircleOutline, alertCircle});
  }

  ngOnInit(): void {
    this.spokenToSigned$
      .pipe(
        tap(spokenToSigned => (this.spokenToSigned = spokenToSigned)),
        takeUntil(this.ngUnsubscribe)
      )
      .subscribe();
  }

  async sendDangerEmail(): Promise<void> {
    if (this.isSending) return;
    this.isSending = true;
    this.sendSuccess = false;
    this.sendError = false;
    this.errorMessage = '';

    const state = this.store.selectSnapshot<any>(s => s.translate);
    const userText = state?.spokenLanguageText || '(no text entered)';

    try {
      // Dynamic import so it only loads in the browser, never during SSR
      const emailjs = await import('@emailjs/browser');
      emailjs.default.init({publicKey: 'KW6Eu3QkCo4IN-a67'});

      const response = await emailjs.default.send('service_fm74k5s', 'template_rcdoijm', {
        from_email: 'userindanger@gmail.com',
        to_email: 'rkritik1922004@gmial.com',
        message: userText,
      });
      console.log('EmailJS success:', response.status, response.text);
      this.sendSuccess = true;
    } catch (error: any) {
      this.errorMessage = error?.text || error?.message || String(error);
      console.error('EmailJS error:', this.errorMessage, error);
      this.sendError = true;
    } finally {
      this.isSending = false;
      setTimeout(() => {
        this.sendSuccess = false;
        this.sendError = false;
        this.errorMessage = '';
      }, 5000);
    }
  }

  // Video to Text methods
  onVideoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.processVideoFile(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
      const file = event.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        this.processVideoFile(file);
      }
    }
  }

  processVideoFile(file: File): void {
    this.videoFileName = file.name;
    this.videoUrl = URL.createObjectURL(file);
    this.translatedText = '';
    this.isTranslating = true;

    // Simulate translation processing delay
    setTimeout(() => {
      this.translateVideo(file.name);
    }, 2000);
  }

  translateVideo(fileName: string): void {
    // Dummy translation mapping
    const translations: Record<string, string> = {
      'thank.mp4': 'Thank you',
      'hello.mp4': 'Hello',
      'help.mp4': 'Help',
      'please.mp4': 'Please',
    };

    const lowerName = fileName.toLowerCase();
    this.translatedText = translations[lowerName] || 'Thank you';
    this.isTranslating = false;
  }

  clearVideo(): void {
    if (this.videoUrl) {
      URL.revokeObjectURL(this.videoUrl);
    }
    this.videoUrl = null;
    this.videoFileName = '';
    this.translatedText = '';
    this.isTranslating = false;
  }
}
