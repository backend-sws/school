<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Bulk Fee Due Invoices</title>
    <style>
        @page {
            size: A4 portrait;
            margin: 7mm 9mm;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: DejaVu Sans, Arial, Helvetica, sans-serif;
            font-size: 13px;
            color: #000000;
            margin: 0;
            padding: 0;
            line-height: 1.3;
        }
        .invoice-page {
            page-break-after: always;
            width: 100%;
        }
        .invoice-page:last-child {
            page-break-after: auto;
        }
        .header-box {
            border-bottom: 2px solid #000000;
            padding-bottom: 6px;
            margin-bottom: 10px;
        }
        .header-table {
            width: 100%;
            border-collapse: collapse;
        }
        .school-name {
            font-size: 20px;
            font-weight: bold;
            text-transform: uppercase;
            color: #000000;
            margin: 0;
        }
        .school-meta {
            font-size: 11.5px;
            font-weight: bold;
            color: #111827;
            margin-top: 2px;
        }
        .doc-badge {
            text-align: right;
            font-size: 12px;
            font-weight: bold;
            color: #000000;
        }
        .doc-title {
            font-size: 15px;
            font-weight: bold;
            text-transform: uppercase;
            color: #000000;
        }
        .invoice-to-box {
            background: #f3f4f6;
            border: 1.5px solid #000000;
            border-radius: 4px;
            padding: 8px 10px;
            margin-bottom: 10px;
        }
        .invoice-to-title {
            font-size: 13px;
            font-weight: bold;
            color: #000000;
            margin-bottom: 4px;
            text-transform: uppercase;
        }
        .student-meta-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
            color: #000000;
        }
        .student-meta-table td {
            padding: 2px 4px;
            vertical-align: top;
        }
        .fees-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        .fees-table th {
            background-color: #e5e7eb;
            color: #000000;
            font-weight: bold;
            text-align: left;
            padding: 6px 6px;
            border-top: 2px solid #000000;
            border-bottom: 2px solid #000000;
            font-size: 12px;
            text-transform: uppercase;
        }
        .fees-table td {
            padding: 4.5px 6px;
            border-bottom: 1px solid #9ca3af;
            font-size: 12.5px;
            color: #000000;
        }
        .fees-table tr.total-row td {
            border-top: 2px solid #000000;
            border-bottom: 2px solid #000000;
            background-color: #e5e7eb;
            font-weight: bold;
            font-size: 14px;
            padding: 7px 6px;
            color: #000000;
        }
        .text-right {
            text-align: right !important;
        }
        .text-center {
            text-align: center !important;
        }
        .footer-note {
            margin-top: 14px;
            width: 100%;
            border-collapse: collapse;
            font-size: 11.5px;
            font-weight: bold;
            color: #000000;
        }
    </style>
</head>
<body>
@foreach ($invoices as $invoice)
    <div class="invoice-page">
        {{-- Institution Header --}}
        <div class="header-box">
            @if(!empty($branding['receipt_header']))
                <div style="width: 100%; margin: 0; padding: 0; line-height: 0;">
                    <img src="{{ $branding['receipt_header'] }}" style="width: 100%; height: auto; border: 0; display: block;">
                </div>
            @else
                <table class="header-table">
                    <tr>
                        <td style="width: 60px; vertical-align: middle;">
                            @if(!empty($branding['logo']))
                                <img src="{{ $branding['logo'] }}" style="max-height: 52px; max-width: 52px;">
                            @endif
                        </td>
                        <td style="vertical-align: middle;">
                            <div class="school-name">{{ $branding['name'] ?? config('app.name') }}</div>
                            @if(!empty($branding['address']))
                                <div class="school-meta">{{ $branding['address'] }}</div>
                            @endif
                            @if(!empty($branding['phone']) || !empty($branding['email']))
                                <div class="school-meta">
                                    {{ implode(' | ', array_filter([$branding['phone'] ?? '', $branding['email'] ?? ''])) }}
                                </div>
                            @endif
                        </td>
                        <td class="doc-badge" style="vertical-align: middle; width: 140px;">
                            <div class="doc-title">Fee Due Slip</div>
                            <div>Date: {{ now()->format('d-M-Y') }}</div>
                        </td>
                    </tr>
                </table>
            @endif
        </div>

        {{-- Invoice To Block --}}
        <div class="invoice-to-box">
            <div class="invoice-to-title">Invoice To :</div>
            <table class="student-meta-table">
                <tr>
                    <td style="width: 55%;"><strong>Name :</strong> {{ $invoice['student_name'] }}</td>
                    <td style="width: 45%;"><strong>Register No :</strong> {{ $invoice['reg_no'] ?: '—' }}</td>
                </tr>
                <tr>
                    <td><strong>Class :</strong> {{ $invoice['class_name'] ?: '—' }}</td>
                    <td><strong>Roll No :</strong> {{ $invoice['roll_no'] ?: '—' }}</td>
                </tr>
                <tr>
                    <td><strong>Father Name :</strong> {{ $invoice['father_name'] ?: '—' }}</td>
                    <td><strong>Mobile :</strong> {{ $invoice['mobile'] ?: '—' }}</td>
                </tr>
                @if(!empty($invoice['address']))
                <tr>
                    <td colspan="2"><strong>Address :</strong> {{ $invoice['address'] }}</td>
                </tr>
                @endif
            </table>
        </div>

        {{-- Fee Dues Breakdown Table --}}
        <table class="fees-table">
            <thead>
                <tr>
                    <th style="width: 6%;">#</th>
                    <th style="width: 36%;">Fees Type</th>
                    <th style="width: 16%;">Due Date</th>
                    <th style="width: 14%;" class="text-right">Amount</th>
                    <th style="width: 14%;" class="text-right">Paid</th>
                    <th style="width: 14%;" class="text-right">Balance</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($invoice['items'] as $idx => $item)
                <tr>
                    <td>{{ $idx + 1 }}</td>
                    <td>
                        <strong>{{ $item['fees_type'] }}</strong>
                        @if(!empty($item['breakdown']))
                            <div style="font-size: 10.5px; color: #374151; font-weight: normal; margin-top: 1px;">
                                {{ $item['breakdown'] }}
                            </div>
                        @endif
                    </td>
                    <td>{{ $item['due_date'] }}</td>
                    <td class="text-right">&#8377;{{ number_format($item['amount'], 2) }}</td>
                    <td class="text-right">&#8377;{{ number_format($item['paid'], 2) }}</td>
                    <td class="text-right"><strong>&#8377;{{ number_format($item['balance'], 2) }}</strong></td>
                </tr>
                @endforeach
                <tr class="total-row">
                    <td colspan="3" class="text-right">Total Pending Dues :</td>
                    <td class="text-right">&#8377;{{ number_format($invoice['total_amount'], 2) }}</td>
                    <td class="text-right">&#8377;{{ number_format($invoice['total_paid'], 2) }}</td>
                    <td class="text-right">&#8377;{{ number_format($invoice['total_balance'], 2) }}</td>
                </tr>
            </tbody>
        </table>

        {{-- Footer --}}
        <table class="footer-note">
            <tr>
                <td style="width: 65%; vertical-align: bottom;">
                    Please clear the pending dues at the earliest to avoid late fee charges.
                </td>
                <td style="width: 35%; text-align: center; vertical-align: bottom;">
                    @if(!empty($branding['authorized_signature']))
                        <img src="{{ $branding['authorized_signature'] }}" style="max-height: 40px; max-width: 120px; display: block; margin: 0 auto 3px;">
                    @else
                        <div style="height: 28px;"></div>
                    @endif
                    <div style="border-top: 1px solid #374151; padding-top: 3px; font-weight: bold;">
                        Authorized Signatory
                    </div>
                </td>
            </tr>
        </table>

        @if(!empty($branding['receipt_footer']))
            <div style="width: 100%; margin-top: 10px; padding: 0; line-height: 0;">
                <img src="{{ $branding['receipt_footer'] }}" style="width: 100%; height: auto; border: 0; display: block;">
            </div>
        @endif
    </div>
@endforeach
</body>
</html>
