import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MasterRecord } from '../../services/master.service';

@Component({
  selector: 'app-master-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './master-form.component.html',
  styleUrls: ['./master-form.component.scss']
})
export class MasterFormComponent implements OnInit {
  masterForm!: FormGroup;
  isEdit = false;

  sourceOptions = [
    { value: 'website', label: 'Website' },
    { value: 'referral', label: 'Referral' },
    { value: 'partner', label: 'Partner' },
    { value: 'social_media', label: 'Social Media' },
    { value: 'walk_in', label: 'Walk In' },
    { value: 'other', label: 'Other' }
  ];

  statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'booked', label: 'Booked' },
    { value: 'sold', label: 'Sold' }
  ];

  typeOptions = [
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'townhouse', label: 'Townhouse' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'land', label: 'Land' },
    { value: 'other', label: 'Other' }
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<MasterFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { master?: MasterRecord }
  ) {
    this.isEdit = !!data?.master;
  }

  ngOnInit(): void {
    this.masterForm = this.fb.group({
      source: [this.data?.master?.source || 'website', [Validators.required]],
      status: [this.data?.master?.status || 'available', [Validators.required]],
      type: [this.data?.master?.type || 'apartment'],
      location: [this.data?.master?.location || ''],
      amenitiesStr: [this.data?.master?.amenities ? this.data.master.amenities.join(', ') : '']
    });
  }

  onSubmit(): void {
    if (this.masterForm.invalid) return;

    const formVal = this.masterForm.value;
    const amenities = formVal.amenitiesStr
      ? formVal.amenitiesStr.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
      : [];

    const payload: Partial<MasterRecord> = {
      source: formVal.source,
      status: formVal.status,
      type: formVal.type,
      location: formVal.location,
      amenities
    };

    this.dialogRef.close(payload);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
