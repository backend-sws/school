@extends('errors.layout')

@section('code', '500')
@section('badge', 'Error 500 • Server Error')
@section('styled_code')
    5<span>0</span>0
@endsection
@section('title', 'Something Went Wrong')
@section('message', 'We encountered an unexpected technical issue while loading this page. Please try again shortly or reach out to support if the issue continues.')
@section('extra_action')
    <a href="{{ url('/contact') }}" class="btn btn-secondary">Contact Support</a>
@endsection
