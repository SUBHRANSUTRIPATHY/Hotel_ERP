import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

type AttendanceTab = 'logs' | 'points' | 'alerts';
type AccessAction = 'check-in' | 'check-out';
type AccessMethod = 'manual' | 'camera' | 'card';

interface AttendanceStat {
  title: string;
  value: string;
  note: string;
  tone: 'teal' | 'green' | 'amber' | 'slate';
}

interface AccessLog {
  person: string;
  id: string;
  contact: string;
  point: string;
  action: AccessAction;
  time: string;
  method: AccessMethod;
}

interface AccessPoint {
  name: string;
  status: 'online' | 'offline';
  location: string;
}

interface SecurityAlert {
  title: string;
  detail: string;
  tone: 'critical' | 'warning' | 'info';
}

@Component({
  selector: 'app-attendance-access',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './attendance-access.html',
  styleUrl: './attendance-access.scss',
})
export class AttendanceAccess implements OnDestroy {
  @ViewChild('videoElement') videoElement?: ElementRef<HTMLVideoElement>;
  @ViewChild('captureCanvas') captureCanvas?: ElementRef<HTMLCanvasElement>;

  activeTab: AttendanceTab = 'alerts';
  activeDialog = false;
  dialogMessage = '';
  isCameraActive = false;
  cameraError = '';
  capturedImage = '';
  searchTerm = '';
  scanMode: AccessAction = 'check-in';

  readonly accessPointOptions = ['MAIN GATE', 'FRONT DESK', 'SERVICE ENTRY', 'POOL GATE'];
  readonly verificationOptions = ['Manual Verification', 'Camera Scan', 'ID Card Scan'];
  readonly accessTypes: AccessAction[] = ['check-in', 'check-out'];

  private cameraStream: MediaStream | null = null;

  stats: AttendanceStat[] = [
    { title: 'Currently Inside', value: '0', note: '+12% from yesterday', tone: 'teal' },
    { title: "Today\'s Check-Ins", value: '0', note: 'Since 6:00 AM', tone: 'green' },
    { title: "Today\'s Check-Outs", value: '0', note: 'Average stay: 2.5 hrs', tone: 'amber' },
    { title: 'Active Gates', value: '1/1', note: '0 gate(s) offline', tone: 'slate' },
  ];

  accessLogs: AccessLog[] = [
    {
      person: 'Alice Johnson',
      id: 'M-1002',
      contact: '+1 555 200 1002',
      point: 'Main Gate',
      action: 'check-in',
      time: '08:05 AM',
      method: 'camera',
    },
    {
      person: 'Bob Wilson',
      id: 'G-2011',
      contact: '+1 555 200 2011',
      point: 'Front Desk',
      action: 'check-out',
      time: '08:40 AM',
      method: 'manual',
    },
    {
      person: 'Nora Thomas',
      id: 'M-1033',
      contact: '+1 555 200 1033',
      point: 'Service Entry',
      action: 'check-in',
      time: '09:10 AM',
      method: 'card',
    },
  ];

  accessPoints: AccessPoint[] = [
    { name: 'Main Gate', status: 'online', location: 'Front drive' },
    { name: 'Front Desk', status: 'online', location: 'Lobby access' },
    { name: 'Service Entry', status: 'offline', location: 'Back corridor' },
    { name: 'Pool Gate', status: 'online', location: 'Outdoor area' },
  ];

  alerts: SecurityAlert[] = [
    {
      title: 'No active alerts.',
      detail: 'Security events will appear here when unusual activity is detected.',
      tone: 'info',
    },
  ];

  readonly manualCheckForm = this.fb.group({
    accessType: ['check-in' as AccessAction, Validators.required],
    searchTerm: ['', Validators.required],
    memberId: ['', Validators.required],
    fullName: ['', Validators.required],
    accessPoint: ['MAIN GATE', Validators.required],
    verificationMethod: ['Manual Verification', Validators.required],
    notes: ['', Validators.required],
  });

  readonly alertForm = this.fb.group({
    alertMessage: ['', [Validators.required, Validators.minLength(4)]],
  });

  constructor(private fb: FormBuilder) {}

  ngOnDestroy(): void {
    this.stopCamera();
  }

  setTab(tab: AttendanceTab): void {
    this.activeTab = tab;
  }

  get currentStats(): AttendanceStat[] {
    return this.stats;
  }

  get filteredLogs(): AccessLog[] {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return this.accessLogs;
    }

    return this.accessLogs.filter(log =>
      [log.person, log.id, log.contact, log.point, log.time, log.action, log.method]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }

  openManualDialog(mode: AccessAction = 'check-in'): void {
    this.scanMode = mode;
    this.activeDialog = true;
    this.cameraError = '';
    this.dialogMessage = '';
    this.manualCheckForm.patchValue({ accessType: mode });
  }

  closeManualDialog(): void {
    this.activeDialog = false;
    this.stopCamera();
    this.cameraError = '';
    this.capturedImage = '';
  }

  lookupAccessPerson(): void {
    const rawQuery = String(this.manualCheckForm.value.searchTerm ?? '').trim();
    const query = rawQuery.toLowerCase();
    const digits = rawQuery.replace(/\D/g, '');

    if (!query) {
      return;
    }

    const match = this.accessLogs.find(log => {
      const contactDigits = log.contact.replace(/\D/g, '');
      return (
        log.person.toLowerCase().includes(query) ||
        log.id.toLowerCase().includes(query) ||
        log.contact.toLowerCase().includes(query) ||
        (digits.length > 0 && contactDigits.includes(digits))
      );
    });

    if (!match) {
      return;
    }

    this.manualCheckForm.patchValue({
      memberId: match.id,
      fullName: match.person,
      accessPoint: match.point.toUpperCase(),
      verificationMethod:
        match.method === 'camera'
          ? 'Camera Scan'
          : match.method === 'card'
            ? 'ID Card Scan'
            : 'Manual Verification',
    });
    this.dialogMessage = `Loaded access details for ${match.person}.`;
  }

  async startCamera(): Promise<void> {
    this.cameraError = '';

    if (!navigator.mediaDevices?.getUserMedia) {
      this.cameraError = 'Camera access is not available in this browser.';
      return;
    }

    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });

      const video = this.videoElement?.nativeElement;
      if (video) {
        video.srcObject = this.cameraStream;
        await video.play();
      }

      this.isCameraActive = true;
    } catch {
      this.cameraError = 'Camera permission was denied or the camera is unavailable.';
      this.isCameraActive = false;
    }
  }

  captureIdCard(): void {
    const video = this.videoElement?.nativeElement;
    const canvas = this.captureCanvas?.nativeElement;

    if (!video || !canvas || !this.cameraStream) {
      this.cameraError = 'Start the camera first before capturing the ID card.';
      return;
    }

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const context = canvas.getContext('2d');

    if (!context) {
      this.cameraError = 'Unable to prepare the capture surface.';
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    this.capturedImage = canvas.toDataURL('image/png');
    this.cameraError = '';
    this.dialogMessage = 'ID card captured successfully.';
  }

  stopCamera(): void {
    this.cameraStream?.getTracks().forEach(track => track.stop());
    this.cameraStream = null;
    this.isCameraActive = false;

    const video = this.videoElement?.nativeElement;
    if (video) {
      video.srcObject = null;
    }
  }

  submitManualCheck(): void {
    this.manualCheckForm.markAllAsTouched();

    if (this.manualCheckForm.invalid) {
      return;
    }

    const value = this.manualCheckForm.getRawValue();
    const action = value.accessType === 'check-out' ? 'check-out' : 'check-in';

    this.accessLogs = [
      {
        person: value.fullName ?? 'Guest',
        id: value.memberId ?? 'N/A',
        contact: String(this.manualCheckForm.value.searchTerm ?? ''),
        point: value.accessPoint ?? 'Main Gate',
        action,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        method: this.capturedImage ? 'camera' : 'manual',
      },
      ...this.accessLogs,
    ];

    this.stats = [
      this.stats[0],
      {
        ...this.stats[1],
        value: String(Number(this.stats[1].value) + (action === 'check-in' ? 1 : 0)),
      },
      {
        ...this.stats[2],
        value: String(Number(this.stats[2].value) + (action === 'check-out' ? 1 : 0)),
      },
      this.stats[3],
    ];

    this.dialogMessage = `Manual ${action.replace('-', ' ')} recorded.`;
    this.manualCheckForm.reset({
      accessType: action,
      accessPoint: 'MAIN GATE',
      verificationMethod: 'Manual Verification',
    });
    this.capturedImage = '';
    this.stopCamera();
  }

  addAlert(): void {
    this.alertForm.markAllAsTouched();

    if (this.alertForm.invalid) {
      return;
    }

    const message = this.alertForm.value.alertMessage ?? 'New alert';
    this.alerts = [
      {
        title: 'Security Alert',
        detail: message,
        tone: 'warning',
      },
      ...this.alerts,
    ];
    this.alertForm.reset();
  }

  hasError(formName: 'manual' | 'alert', controlName: string, errorName: string): boolean {
    const form = formName === 'manual' ? this.manualCheckForm : this.alertForm;
    const control = (form as any).get(controlName);
    return !!control && control.touched && control.hasError(errorName);
  }

  errorMessage(formName: 'manual' | 'alert', controlName: string): string {
    const form = formName === 'manual' ? this.manualCheckForm : this.alertForm;
    const control = (form as any).get(controlName);

    if (!control || !control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required.';
    }

    if (control.errors['minlength']) {
      return 'Please enter more characters.';
    }

    return 'Please correct this field.';
  }

  getAlertToneClass(tone: SecurityAlert['tone']): string {
    return tone;
  }

  getAccessActionLabel(action: AccessAction): string {
    return action === 'check-in' ? 'Check-In' : 'Check-Out';
  }

  getAccessMethodLabel(method: AccessMethod): string {
    return method === 'camera' ? 'Camera Scan' : method === 'card' ? 'ID Card Scan' : 'Manual';
  }
}
