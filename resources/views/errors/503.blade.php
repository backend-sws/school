@extends('errors.layout')

@section('code', '503')
@section('badge', 'Error 503 • Maintenance Mode')
@section('styled_code')
    5<span>0</span>3
@endsection
@section('title', 'Service Temporarily Unavailable')
@section('message', 'Our campus portal is currently undergoing brief maintenance or updates. Please check back in a few minutes.')
@section('extra_action')
    <a href="{{ url()->current() }}" class="btn btn-secondary">Try Again</a>
@endsection
